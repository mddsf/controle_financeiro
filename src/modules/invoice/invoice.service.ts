import { InvoiceStatus, Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { createAuditLog } from '../../shared/utils/audit.utils.js';
import { AuditAction } from '../../shared/types/index.js';
import { CreditCardService } from '../credit-card/credit-card.service.js';

const creditCardService = new CreditCardService();

export class InvoiceService {
  async getInvoiceById(id: string) {
    return prisma.invoice.findUnique({
      where: { id },
      include: {
        creditCard: true,
        transactions: {
          include: {
            category: true,
            location: true,
          },
        },
        installments: {
          include: {
            installmentPurchase: true,
          },
        },
      },
    });
  }

  async getInvoiceTransactions(invoiceId: string) {
    return prisma.transaction.findMany({
      where: { invoiceId },
      include: {
        category: true,
        location: true,
      },
      orderBy: { transactionDate: 'desc' },
    });
  }

  async payInvoice(
    id: string,
    userId: string,
    amount: number,
    paymentMethod: string,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: { creditCard: true },
    });

    if (!invoice) {
      throw new Error('Fatura não encontrada');
    }

    if (invoice.creditCard.userId !== userId) {
      throw new Error('Fatura não pertence a você');
    }

    const oldInvoice = { ...invoice };
    const paymentAmount = new Prisma.Decimal(amount);
    const newPaidAmount = invoice.paidAmount.plus(paymentAmount);

    let newStatus: InvoiceStatus;
    if (newPaidAmount.greaterThanOrEqualTo(invoice.totalAmount)) {
      newStatus = InvoiceStatus.PAID;
    } else if (newPaidAmount.greaterThan(0)) {
      newStatus = InvoiceStatus.PARTIAL;
    } else {
      newStatus = invoice.status;
    }

    const updatedInvoice = await prisma.invoice.update({
      where: { id },
      data: {
        paidAmount: newPaidAmount,
        paymentMethod,
        status: newStatus,
        paidAt: newStatus === InvoiceStatus.PAID ? new Date() : null,
      },
      include: {
        creditCard: true,
      },
    });

    // Update available limit
    await creditCardService.updateAvailableLimit(
      invoice.creditCardId,
      paymentAmount,
      'increase'
    );

    await createAuditLog({
      userId,
      entity: 'Invoice',
      entityId: id,
      action: AuditAction.UPDATE,
      oldData: oldInvoice,
      newData: { ...updatedInvoice, paymentAmount: amount, paymentMethod },
      ...auditInfo,
    });

    return updatedInvoice;
  }

  async closeInvoice(invoiceId: string) {
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
    });

    if (!invoice || invoice.status !== InvoiceStatus.OPEN) {
      return;
    }

    // Calculate total from transactions and installments
    const transactions = await prisma.transaction.findMany({
      where: { invoiceId },
    });

    const installments = await prisma.installment.findMany({
      where: { invoiceId },
    });

    const totalFromTransactions = transactions.reduce(
      (sum, t) => sum.plus(t.amount),
      new Prisma.Decimal(0)
    );

    const totalFromInstallments = installments.reduce(
      (sum, i) => sum.plus(i.amount),
      new Prisma.Decimal(0)
    );

    const totalAmount = totalFromTransactions.plus(totalFromInstallments);

    await prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        totalAmount,
        status: InvoiceStatus.CLOSED,
      },
    });
  }

  async markOverdueInvoices() {
    const now = new Date();

    await prisma.invoice.updateMany({
      where: {
        dueDate: { lt: now },
        status: { in: [InvoiceStatus.OPEN, InvoiceStatus.CLOSED, InvoiceStatus.PARTIAL] },
      },
      data: {
        status: InvoiceStatus.OVERDUE,
      },
    });
  }

  async getOrCreateInvoice(creditCardId: string, referenceDate: Date) {
    const firstOfMonth = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), 1);

    let invoice = await prisma.invoice.findFirst({
      where: {
        creditCardId,
        referenceDate: firstOfMonth,
      },
    });

    if (!invoice) {
      const creditCard = await prisma.creditCard.findUnique({
        where: { id: creditCardId },
      });

      if (!creditCard) {
        throw new Error('Cartão de crédito não encontrado');
      }

      const closingDate = new Date(
        firstOfMonth.getFullYear(),
        firstOfMonth.getMonth(),
        creditCard.closingDay
      );

      let dueMonth = firstOfMonth.getMonth() + 1;
      let dueYear = firstOfMonth.getFullYear();
      if (dueMonth > 11) {
        dueMonth = 0;
        dueYear += 1;
      }
      const dueDate = new Date(dueYear, dueMonth, creditCard.dueDay);

      invoice = await prisma.invoice.create({
        data: {
          creditCardId,
          referenceDate: firstOfMonth,
          closingDate,
          dueDate,
        },
      });
    }

    return invoice;
  }
}
