import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { CreateCreditCardInput, UpdateCreditCardInput } from './credit-card.schema.js';
import { createAuditLog } from '../../shared/utils/audit.utils.js';
import { AuditAction } from '../../shared/types/index.js';

export class CreditCardService {
  async createCreditCard(
    userId: string,
    data: CreateCreditCardInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const creditLimit = new Prisma.Decimal(data.creditLimit);

    const creditCard = await prisma.creditCard.create({
      data: {
        userId,
        name: data.name,
        lastFourDigits: data.lastFourDigits,
        creditLimit,
        availableLimit: creditLimit,
        closingDay: data.closingDay,
        dueDay: data.dueDay,
        bestPurchaseDay: data.bestPurchaseDay || data.closingDay,
      },
    });

    await createAuditLog({
      userId,
      entity: 'CreditCard',
      entityId: creditCard.id,
      action: AuditAction.CREATE,
      oldData: null,
      newData: creditCard,
      ...auditInfo,
    });

    return creditCard;
  }

  async getCreditCardsByUserId(userId: string) {
    return prisma.creditCard.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getCreditCardById(id: string, userId: string) {
    return prisma.creditCard.findFirst({
      where: { id, userId },
    });
  }

  async updateCreditCard(
    id: string,
    userId: string,
    data: UpdateCreditCardInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const oldCard = await prisma.creditCard.findFirst({
      where: { id, userId },
    });

    if (!oldCard) {
      throw new Error('Cartão de crédito não encontrado');
    }

    const updateData: Prisma.CreditCardUpdateInput = {
      ...data,
      creditLimit: data.creditLimit ? new Prisma.Decimal(data.creditLimit) : undefined,
    };

    // If credit limit is updated, recalculate available limit
    if (data.creditLimit) {
      const invoices = await prisma.invoice.findMany({
        where: {
          creditCardId: id,
          status: { in: ['OPEN', 'CLOSED'] },
        },
      });

      const usedLimit = invoices.reduce(
        (sum, inv) => sum.plus(inv.totalAmount.minus(inv.paidAmount)),
        new Prisma.Decimal(0)
      );

      updateData.availableLimit = new Prisma.Decimal(data.creditLimit).minus(usedLimit);
    }

    const creditCard = await prisma.creditCard.update({
      where: { id },
      data: updateData,
    });

    await createAuditLog({
      userId,
      entity: 'CreditCard',
      entityId: id,
      action: AuditAction.UPDATE,
      oldData: oldCard,
      newData: creditCard,
      ...auditInfo,
    });

    return creditCard;
  }

  async deleteCreditCard(
    id: string,
    userId: string,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const creditCard = await prisma.creditCard.findFirst({
      where: { id, userId },
    });

    if (!creditCard) {
      throw new Error('Cartão de crédito não encontrado');
    }

    await prisma.creditCard.delete({ where: { id } });

    await createAuditLog({
      userId,
      entity: 'CreditCard',
      entityId: id,
      action: AuditAction.DELETE,
      oldData: creditCard,
      newData: null,
      ...auditInfo,
    });
  }

  async getInvoicesByCreditCardId(creditCardId: string, userId: string) {
    const creditCard = await prisma.creditCard.findFirst({
      where: { id: creditCardId, userId },
    });

    if (!creditCard) {
      throw new Error('Cartão de crédito não encontrado');
    }

    return prisma.invoice.findMany({
      where: { creditCardId },
      orderBy: { referenceDate: 'desc' },
    });
  }

  async getCurrentInvoice(creditCardId: string, userId: string) {
    const creditCard = await prisma.creditCard.findFirst({
      where: { id: creditCardId, userId },
    });

    if (!creditCard) {
      throw new Error('Cartão de crédito não encontrado');
    }

    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    let invoice = await prisma.invoice.findFirst({
      where: {
        creditCardId,
        referenceDate: currentMonth,
      },
      include: {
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

    // Create invoice if not exists
    if (!invoice) {
      const closingDate = new Date(now.getFullYear(), now.getMonth(), creditCard.closingDay);
      let dueMonth = now.getMonth() + 1;
      let dueYear = now.getFullYear();
      if (dueMonth > 11) {
        dueMonth = 0;
        dueYear += 1;
      }
      const dueDate = new Date(dueYear, dueMonth, creditCard.dueDay);

      invoice = await prisma.invoice.create({
        data: {
          creditCardId,
          referenceDate: currentMonth,
          closingDate,
          dueDate,
        },
        include: {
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

    return invoice;
  }

  async updateAvailableLimit(creditCardId: string, amount: Prisma.Decimal, operation: 'increase' | 'decrease') {
    const creditCard = await prisma.creditCard.findUnique({
      where: { id: creditCardId },
    });

    if (!creditCard) return;

    const newLimit =
      operation === 'increase'
        ? creditCard.availableLimit.plus(amount)
        : creditCard.availableLimit.minus(amount);

    await prisma.creditCard.update({
      where: { id: creditCardId },
      data: { availableLimit: newLimit },
    });
  }
}
