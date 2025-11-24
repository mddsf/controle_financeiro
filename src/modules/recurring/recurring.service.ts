import { Prisma, RecurringType } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { CreateRecurringInput, UpdateRecurringInput } from './recurring.schema.js';
import { createAuditLog } from '../../shared/utils/audit.utils.js';
import { AuditAction } from '../../shared/types/index.js';

export class RecurringService {
  async createRecurring(
    workspaceId: string,
    userId: string,
    data: CreateRecurringInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const recurring = await prisma.recurringTransaction.create({
      data: {
        workspaceId,
        categoryId: data.categoryId,
        name: data.name,
        description: data.description,
        amount: new Prisma.Decimal(data.amount),
        dueDay: data.dueDay,
        type: data.type as RecurringType,
      },
      include: {
        category: true,
      },
    });

    await createAuditLog({
      userId,
      entity: 'RecurringTransaction',
      entityId: recurring.id,
      action: AuditAction.CREATE,
      oldData: null,
      newData: recurring,
      ...auditInfo,
    });

    return recurring;
  }

  async getRecurringsByWorkspaceId(workspaceId: string) {
    return prisma.recurringTransaction.findMany({
      where: { workspaceId },
      include: {
        category: true,
      },
      orderBy: [{ isActive: 'desc' }, { dueDay: 'asc' }],
    });
  }

  async getRecurringById(id: string, workspaceId: string) {
    return prisma.recurringTransaction.findFirst({
      where: { id, workspaceId },
      include: {
        category: true,
      },
    });
  }

  async updateRecurring(
    id: string,
    workspaceId: string,
    userId: string,
    data: UpdateRecurringInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const oldRecurring = await prisma.recurringTransaction.findFirst({
      where: { id, workspaceId },
    });

    if (!oldRecurring) {
      throw new Error('Transação recorrente não encontrada');
    }

    const updateData: Prisma.RecurringTransactionUpdateInput = {
      ...data,
      amount: data.amount ? new Prisma.Decimal(data.amount) : undefined,
      type: data.type as RecurringType | undefined,
    };

    const recurring = await prisma.recurringTransaction.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
      },
    });

    await createAuditLog({
      userId,
      entity: 'RecurringTransaction',
      entityId: id,
      action: AuditAction.UPDATE,
      oldData: oldRecurring,
      newData: recurring,
      ...auditInfo,
    });

    return recurring;
  }

  async deleteRecurring(
    id: string,
    workspaceId: string,
    userId: string,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const recurring = await prisma.recurringTransaction.findFirst({
      where: { id, workspaceId },
    });

    if (!recurring) {
      throw new Error('Transação recorrente não encontrada');
    }

    await prisma.recurringTransaction.delete({ where: { id } });

    await createAuditLog({
      userId,
      entity: 'RecurringTransaction',
      entityId: id,
      action: AuditAction.DELETE,
      oldData: recurring,
      newData: null,
      ...auditInfo,
    });
  }

  async getActiveRecurringsForDay(day: number) {
    return prisma.recurringTransaction.findMany({
      where: {
        dueDay: day,
        isActive: true,
      },
      include: {
        category: true,
        workspace: true,
      },
    });
  }

  async getTotalMonthlyRecurrings(workspaceId: string): Promise<number> {
    const recurrings = await prisma.recurringTransaction.findMany({
      where: {
        workspaceId,
        isActive: true,
      },
    });

    return recurrings.reduce((sum, r) => sum + r.amount.toNumber(), 0);
  }
}
