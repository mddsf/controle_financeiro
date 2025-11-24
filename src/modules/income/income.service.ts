import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { CreateIncomeInput, UpdateIncomeInput } from './income.schema.js';
import { createAuditLog } from '../../shared/utils/audit.utils.js';
import { AuditAction } from '../../shared/types/index.js';

export class IncomeService {
  async createIncome(
    userId: string,
    data: CreateIncomeInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const income = await prisma.income.create({
      data: {
        userId,
        name: data.name,
        amount: new Prisma.Decimal(data.amount),
        type: data.type,
        dayOfMonth: data.dayOfMonth,
        date: data.date ? new Date(data.date) : null,
        description: data.description,
      },
    });

    await createAuditLog({
      userId,
      entity: 'Income',
      entityId: income.id,
      action: AuditAction.CREATE,
      oldData: null,
      newData: income,
      ...auditInfo,
    });

    return income;
  }

  async getIncomesByUserId(userId: string) {
    return prisma.income.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getIncomeById(id: string, userId: string) {
    return prisma.income.findFirst({
      where: { id, userId },
    });
  }

  async updateIncome(
    id: string,
    userId: string,
    data: UpdateIncomeInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const oldIncome = await prisma.income.findFirst({
      where: { id, userId },
    });

    if (!oldIncome) {
      throw new Error('Receita não encontrada');
    }

    const updateData: Prisma.IncomeUpdateInput = {
      ...data,
      amount: data.amount ? new Prisma.Decimal(data.amount) : undefined,
      date: data.date ? new Date(data.date) : data.date === null ? null : undefined,
    };

    const income = await prisma.income.update({
      where: { id },
      data: updateData,
    });

    await createAuditLog({
      userId,
      entity: 'Income',
      entityId: id,
      action: AuditAction.UPDATE,
      oldData: oldIncome,
      newData: income,
      ...auditInfo,
    });

    return income;
  }

  async deleteIncome(
    id: string,
    userId: string,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const income = await prisma.income.findFirst({
      where: { id, userId },
    });

    if (!income) {
      throw new Error('Receita não encontrada');
    }

    await prisma.income.delete({ where: { id } });

    await createAuditLog({
      userId,
      entity: 'Income',
      entityId: id,
      action: AuditAction.DELETE,
      oldData: income,
      newData: null,
      ...auditInfo,
    });
  }

  async getActiveIncomes(userId: string) {
    return prisma.income.findMany({
      where: { userId, isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async getTotalMonthlyIncome(userId: string): Promise<number> {
    const incomes = await prisma.income.findMany({
      where: {
        userId,
        isActive: true,
        type: 'MONTHLY_FIXED',
      },
    });

    return incomes.reduce((sum, income) => sum + income.amount.toNumber(), 0);
  }
}
