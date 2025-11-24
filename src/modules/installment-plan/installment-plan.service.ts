import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { CreateInstallmentPlanInput, UpdateInstallmentPlanInput } from './installment-plan.schema.js';
import { createAuditLog } from '../../shared/utils/audit.utils.js';
import { AuditAction } from '../../shared/types/index.js';

export class InstallmentPlanService {
  async createInstallmentPlan(
    userId: string,
    data: CreateInstallmentPlanInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const installmentPlan = await prisma.installmentPlan.create({
      data: {
        userId,
        name: data.name,
        creditLimit: new Prisma.Decimal(data.creditLimit),
      },
    });

    await createAuditLog({
      userId,
      entity: 'InstallmentPlan',
      entityId: installmentPlan.id,
      action: AuditAction.CREATE,
      oldData: null,
      newData: installmentPlan,
      ...auditInfo,
    });

    return installmentPlan;
  }

  async getInstallmentPlansByUserId(userId: string) {
    return prisma.installmentPlan.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getInstallmentPlanById(id: string, userId: string) {
    return prisma.installmentPlan.findFirst({
      where: { id, userId },
    });
  }

  async updateInstallmentPlan(
    id: string,
    userId: string,
    data: UpdateInstallmentPlanInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const oldPlan = await prisma.installmentPlan.findFirst({
      where: { id, userId },
    });

    if (!oldPlan) {
      throw new Error('Crediário não encontrado');
    }

    const updateData: Prisma.InstallmentPlanUpdateInput = {
      ...data,
      creditLimit: data.creditLimit ? new Prisma.Decimal(data.creditLimit) : undefined,
    };

    const installmentPlan = await prisma.installmentPlan.update({
      where: { id },
      data: updateData,
    });

    await createAuditLog({
      userId,
      entity: 'InstallmentPlan',
      entityId: id,
      action: AuditAction.UPDATE,
      oldData: oldPlan,
      newData: installmentPlan,
      ...auditInfo,
    });

    return installmentPlan;
  }

  async deleteInstallmentPlan(
    id: string,
    userId: string,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const installmentPlan = await prisma.installmentPlan.findFirst({
      where: { id, userId },
    });

    if (!installmentPlan) {
      throw new Error('Crediário não encontrado');
    }

    await prisma.installmentPlan.delete({ where: { id } });

    await createAuditLog({
      userId,
      entity: 'InstallmentPlan',
      entityId: id,
      action: AuditAction.DELETE,
      oldData: installmentPlan,
      newData: null,
      ...auditInfo,
    });
  }

  async updateUsedLimit(id: string, amount: Prisma.Decimal, operation: 'increase' | 'decrease') {
    const plan = await prisma.installmentPlan.findUnique({ where: { id } });
    if (!plan) return;

    const newUsedLimit =
      operation === 'increase'
        ? plan.usedLimit.plus(amount)
        : plan.usedLimit.minus(amount);

    await prisma.installmentPlan.update({
      where: { id },
      data: { usedLimit: newUsedLimit.isNegative() ? new Prisma.Decimal(0) : newUsedLimit },
    });
  }
}
