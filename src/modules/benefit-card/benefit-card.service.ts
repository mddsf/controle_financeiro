import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { CreateBenefitCardInput, UpdateBenefitCardInput } from './benefit-card.schema.js';
import { createAuditLog } from '../../shared/utils/audit.utils.js';
import { AuditAction } from '../../shared/types/index.js';

export class BenefitCardService {
  async createBenefitCard(
    userId: string,
    data: CreateBenefitCardInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const benefitCard = await prisma.benefitCard.create({
      data: {
        userId,
        name: data.name,
        lastFourDigits: data.lastFourDigits,
        monthlyRecharge: new Prisma.Decimal(data.monthlyRecharge),
        rechargeDay: data.rechargeDay,
        currentBalance: new Prisma.Decimal(data.currentBalance || 0),
      },
    });

    await createAuditLog({
      userId,
      entity: 'BenefitCard',
      entityId: benefitCard.id,
      action: AuditAction.CREATE,
      oldData: null,
      newData: benefitCard,
      ...auditInfo,
    });

    return benefitCard;
  }

  async getBenefitCardsByUserId(userId: string) {
    return prisma.benefitCard.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getBenefitCardById(id: string, userId: string) {
    return prisma.benefitCard.findFirst({
      where: { id, userId },
    });
  }

  async updateBenefitCard(
    id: string,
    userId: string,
    data: UpdateBenefitCardInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const oldCard = await prisma.benefitCard.findFirst({
      where: { id, userId },
    });

    if (!oldCard) {
      throw new Error('Cartão de benefícios não encontrado');
    }

    const updateData: Prisma.BenefitCardUpdateInput = {
      ...data,
      monthlyRecharge: data.monthlyRecharge ? new Prisma.Decimal(data.monthlyRecharge) : undefined,
    };

    const benefitCard = await prisma.benefitCard.update({
      where: { id },
      data: updateData,
    });

    await createAuditLog({
      userId,
      entity: 'BenefitCard',
      entityId: id,
      action: AuditAction.UPDATE,
      oldData: oldCard,
      newData: benefitCard,
      ...auditInfo,
    });

    return benefitCard;
  }

  async deleteBenefitCard(
    id: string,
    userId: string,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const benefitCard = await prisma.benefitCard.findFirst({
      where: { id, userId },
    });

    if (!benefitCard) {
      throw new Error('Cartão de benefícios não encontrado');
    }

    await prisma.benefitCard.delete({ where: { id } });

    await createAuditLog({
      userId,
      entity: 'BenefitCard',
      entityId: id,
      action: AuditAction.DELETE,
      oldData: benefitCard,
      newData: null,
      ...auditInfo,
    });
  }

  async manualRecharge(
    id: string,
    userId: string,
    amount: number,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const benefitCard = await prisma.benefitCard.findFirst({
      where: { id, userId },
    });

    if (!benefitCard) {
      throw new Error('Cartão de benefícios não encontrado');
    }

    const rechargeAmount = new Prisma.Decimal(amount);
    const newBalance = benefitCard.currentBalance.plus(rechargeAmount);

    const [updatedCard, recharge] = await prisma.$transaction([
      prisma.benefitCard.update({
        where: { id },
        data: { currentBalance: newBalance },
      }),
      prisma.benefitCardRecharge.create({
        data: {
          benefitCardId: id,
          amount: rechargeAmount,
          rechargeDate: new Date(),
          isAutomatic: false,
        },
      }),
    ]);

    await createAuditLog({
      userId,
      entity: 'BenefitCardRecharge',
      entityId: recharge.id,
      action: AuditAction.CREATE,
      oldData: { balance: benefitCard.currentBalance.toString() },
      newData: { balance: newBalance.toString(), recharge },
      ...auditInfo,
    });

    return updatedCard;
  }

  async getRecharges(id: string, userId: string) {
    const benefitCard = await prisma.benefitCard.findFirst({
      where: { id, userId },
    });

    if (!benefitCard) {
      throw new Error('Cartão de benefícios não encontrado');
    }

    return prisma.benefitCardRecharge.findMany({
      where: { benefitCardId: id },
      orderBy: { rechargeDate: 'desc' },
    });
  }

  async processAutomaticRecharges() {
    const today = new Date().getDate();

    const cardsToRecharge = await prisma.benefitCard.findMany({
      where: {
        rechargeDay: today,
        isActive: true,
      },
    });

    for (const card of cardsToRecharge) {
      const newBalance = card.currentBalance.plus(card.monthlyRecharge);

      await prisma.$transaction([
        prisma.benefitCard.update({
          where: { id: card.id },
          data: { currentBalance: newBalance },
        }),
        prisma.benefitCardRecharge.create({
          data: {
            benefitCardId: card.id,
            amount: card.monthlyRecharge,
            rechargeDate: new Date(),
            isAutomatic: true,
          },
        }),
      ]);
    }

    return cardsToRecharge.length;
  }

  async updateBalance(id: string, amount: Prisma.Decimal, operation: 'add' | 'subtract') {
    const card = await prisma.benefitCard.findUnique({ where: { id } });
    if (!card) return;

    const newBalance =
      operation === 'add'
        ? card.currentBalance.plus(amount)
        : card.currentBalance.minus(amount);

    await prisma.benefitCard.update({
      where: { id },
      data: { currentBalance: newBalance },
    });
  }
}
