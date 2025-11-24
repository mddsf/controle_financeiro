import { PaymentMethod, Prisma, TransactionType } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { CreateTransactionInput, UpdateTransactionInput, ListTransactionsInput } from './transaction.schema.js';
import { createAuditLog } from '../../shared/utils/audit.utils.js';
import { AuditAction, getPagination, createPaginatedResponse } from '../../shared/types/index.js';
import { AccountService } from '../account/account.service.js';
import { CreditCardService } from '../credit-card/credit-card.service.js';
import { BenefitCardService } from '../benefit-card/benefit-card.service.js';
import { InstallmentPlanService } from '../installment-plan/installment-plan.service.js';
import { InvoiceService } from '../invoice/invoice.service.js';
import { LocationService } from '../location/location.service.js';
import { getInvoiceReferenceDate } from '../../shared/utils/date.utils.js';

const accountService = new AccountService();
const creditCardService = new CreditCardService();
const benefitCardService = new BenefitCardService();
const installmentPlanService = new InstallmentPlanService();
const invoiceService = new InvoiceService();
const locationService = new LocationService();

export class TransactionService {
  async createTransaction(
    workspaceId: string,
    userId: string,
    data: CreateTransactionInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const transactionDate = new Date(data.transactionDate);
    const amount = new Prisma.Decimal(data.amount);

    // Handle location - create if only name is provided
    let locationId = data.locationId;
    if (!locationId && data.locationName) {
      const location = await locationService.getOrCreateLocation(
        workspaceId,
        data.locationName,
        userId,
        auditInfo
      );
      locationId = location.id;
    }

    // Handle credit card invoice
    let invoiceId: string | null = null;
    if (data.creditCardId && data.paymentMethod === 'CREDIT') {
      const creditCard = await prisma.creditCard.findUnique({
        where: { id: data.creditCardId },
      });

      if (creditCard) {
        const referenceDate = getInvoiceReferenceDate(creditCard.closingDay, transactionDate);
        const invoice = await invoiceService.getOrCreateInvoice(data.creditCardId, referenceDate);
        invoiceId = invoice.id;
      }
    }

    const transaction = await prisma.transaction.create({
      data: {
        workspaceId,
        categoryId: data.categoryId,
        locationId,
        accountId: data.accountId,
        creditCardId: data.creditCardId,
        benefitCardId: data.benefitCardId,
        installmentPlanId: data.installmentPlanId,
        invoiceId,
        type: data.type as TransactionType,
        paymentMethod: data.paymentMethod as PaymentMethod,
        amount,
        description: data.description,
        notes: data.notes,
        transactionDate,
        transactionTime: data.transactionTime ? new Date(data.transactionTime) : null,
        isThirdPartyTransfer: data.isThirdPartyTransfer || false,
        thirdPartyName: data.thirdPartyName,
        thirdPartyPhone: data.thirdPartyPhone,
      },
      include: {
        category: true,
        location: true,
        account: true,
        creditCard: true,
        benefitCard: true,
        installmentPlan: true,
        invoice: true,
      },
    });

    // Update balances based on payment method
    await this.updateBalances(transaction, 'create');

    await createAuditLog({
      userId,
      entity: 'Transaction',
      entityId: transaction.id,
      action: AuditAction.CREATE,
      oldData: null,
      newData: transaction,
      ...auditInfo,
    });

    return transaction;
  }

  async getTransactionsByWorkspaceId(workspaceId: string, filters: ListTransactionsInput) {
    const { skip, take, page, limit } = getPagination(filters);

    const where: Prisma.TransactionWhereInput = {
      workspaceId,
    };

    if (filters.startDate) {
      where.transactionDate = {
        ...(where.transactionDate as object),
        gte: new Date(filters.startDate),
      };
    }

    if (filters.endDate) {
      where.transactionDate = {
        ...(where.transactionDate as object),
        lte: new Date(filters.endDate),
      };
    }

    if (filters.categoryId) {
      where.categoryId = filters.categoryId;
    }

    if (filters.paymentMethod) {
      where.paymentMethod = filters.paymentMethod as PaymentMethod;
    }

    if (filters.type) {
      where.type = filters.type as TransactionType;
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        skip,
        take,
        orderBy: { transactionDate: 'desc' },
        include: {
          category: true,
          location: true,
          account: true,
          creditCard: true,
          benefitCard: true,
          installmentPlan: true,
        },
      }),
      prisma.transaction.count({ where }),
    ]);

    return createPaginatedResponse(transactions, total, page, limit);
  }

  async getTransactionById(id: string, workspaceId: string) {
    return prisma.transaction.findFirst({
      where: { id, workspaceId },
      include: {
        category: true,
        location: true,
        account: true,
        creditCard: true,
        benefitCard: true,
        installmentPlan: true,
        invoice: true,
        installmentPurchase: true,
      },
    });
  }

  async updateTransaction(
    id: string,
    workspaceId: string,
    userId: string,
    data: UpdateTransactionInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const oldTransaction = await prisma.transaction.findFirst({
      where: { id, workspaceId },
      include: {
        category: true,
        location: true,
        account: true,
        creditCard: true,
        benefitCard: true,
        installmentPlan: true,
      },
    });

    if (!oldTransaction) {
      throw new Error('Transação não encontrada');
    }

    // Reverse old balance changes
    await this.updateBalances(oldTransaction, 'delete');

    const updateData: Prisma.TransactionUpdateInput = {
      categoryId: data.categoryId,
      locationId: data.locationId,
      amount: data.amount ? new Prisma.Decimal(data.amount) : undefined,
      description: data.description,
      notes: data.notes,
      transactionDate: data.transactionDate ? new Date(data.transactionDate) : undefined,
      transactionTime: data.transactionTime ? new Date(data.transactionTime) : data.transactionTime === null ? null : undefined,
      thirdPartyName: data.thirdPartyName,
      thirdPartyPhone: data.thirdPartyPhone,
    };

    const transaction = await prisma.transaction.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
        location: true,
        account: true,
        creditCard: true,
        benefitCard: true,
        installmentPlan: true,
      },
    });

    // Apply new balance changes
    await this.updateBalances(transaction, 'create');

    await createAuditLog({
      userId,
      entity: 'Transaction',
      entityId: id,
      action: AuditAction.UPDATE,
      oldData: oldTransaction,
      newData: transaction,
      ...auditInfo,
    });

    return transaction;
  }

  async deleteTransaction(
    id: string,
    workspaceId: string,
    userId: string,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const transaction = await prisma.transaction.findFirst({
      where: { id, workspaceId },
      include: {
        account: true,
        creditCard: true,
        benefitCard: true,
        installmentPlan: true,
      },
    });

    if (!transaction) {
      throw new Error('Transação não encontrada');
    }

    // Reverse balance changes
    await this.updateBalances(transaction, 'delete');

    await prisma.transaction.delete({ where: { id } });

    await createAuditLog({
      userId,
      entity: 'Transaction',
      entityId: id,
      action: AuditAction.DELETE,
      oldData: transaction,
      newData: null,
      ...auditInfo,
    });
  }

  private async updateBalances(
    transaction: {
      type: TransactionType;
      paymentMethod: PaymentMethod;
      amount: Prisma.Decimal;
      accountId: string | null;
      creditCardId: string | null;
      benefitCardId: string | null;
      installmentPlanId: string | null;
    },
    operation: 'create' | 'delete'
  ) {
    const isCreating = operation === 'create';
    const isExpense = transaction.type === 'EXPENSE' || transaction.type === 'THIRD_PARTY';

    // For account (debit, pix, cash, doc/ted, boleto)
    if (transaction.accountId) {
      const balanceOperation = isCreating
        ? (isExpense ? 'subtract' : 'add')
        : (isExpense ? 'add' : 'subtract');
      await accountService.updateBalance(transaction.accountId, transaction.amount, balanceOperation);
    }

    // For credit card
    if (transaction.creditCardId) {
      const limitOperation = isCreating
        ? (isExpense ? 'decrease' : 'increase')
        : (isExpense ? 'increase' : 'decrease');
      await creditCardService.updateAvailableLimit(transaction.creditCardId, transaction.amount, limitOperation);
    }

    // For benefit card
    if (transaction.benefitCardId) {
      const balanceOperation = isCreating
        ? (isExpense ? 'subtract' : 'add')
        : (isExpense ? 'add' : 'subtract');
      await benefitCardService.updateBalance(transaction.benefitCardId, transaction.amount, balanceOperation);
    }

    // For installment plan
    if (transaction.installmentPlanId) {
      const limitOperation = isCreating
        ? (isExpense ? 'increase' : 'decrease')
        : (isExpense ? 'decrease' : 'increase');
      await installmentPlanService.updateUsedLimit(transaction.installmentPlanId, transaction.amount, limitOperation);
    }
  }
}
