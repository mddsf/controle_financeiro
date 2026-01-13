import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { CreateAccountInput, UpdateAccountInput } from './account.schema.js';
import { createAuditLog } from '../../shared/utils/audit.utils.js';
import { AuditAction } from '../../shared/types/index.js';

export class AccountService {
  async createAccount(
    userId: string,
    data: CreateAccountInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const account = await prisma.account.create({
      data: {
        userId,
        name: data.name,
        bank: data.bank,
        accountType: data.accountType,
        balance: new Prisma.Decimal(data.balance || 0),
      },
    });

    await createAuditLog({
      userId,
      entity: 'Account',
      entityId: account.id,
      action: AuditAction.CREATE,
      oldData: null,
      newData: account,
      ...auditInfo,
    });

    return account;
  }

  async getAccountsByUserId(userId: string) {
    return prisma.account.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAccountById(id: string, userId: string) {
    return prisma.account.findFirst({
      where: { id, userId },
    });
  }

  async updateAccount(
    id: string,
    userId: string,
    data: UpdateAccountInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const oldAccount = await prisma.account.findFirst({
      where: { id, userId },
    });

    if (!oldAccount) {
      throw new Error('Conta não encontrada');
    }

    const account = await prisma.account.update({
      where: { id },
      data,
    });

    await createAuditLog({
      userId,
      entity: 'Account',
      entityId: id,
      action: AuditAction.UPDATE,
      oldData: oldAccount,
      newData: account,
      ...auditInfo,
    });

    return account;
  }

  async adjustBalance(
    id: string,
    userId: string,
    balance: number,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const oldAccount = await prisma.account.findFirst({
      where: { id, userId },
    });

    if (!oldAccount) {
      throw new Error('Conta não encontrada');
    }

    const account = await prisma.account.update({
      where: { id },
      data: { balance: new Prisma.Decimal(balance) },
    });

    await createAuditLog({
      userId,
      entity: 'Account',
      entityId: id,
      action: AuditAction.UPDATE,
      oldData: { balance: oldAccount.balance.toString() },
      newData: { balance: balance.toString(), reason: 'balance_adjustment' },
      ...auditInfo,
    });

    return account;
  }

  async deleteAccount(
    id: string,
    userId: string,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const account = await prisma.account.findFirst({
      where: { id, userId },
    });

    if (!account) {
      throw new Error('Conta não encontrada');
    }

    await prisma.account.delete({ where: { id } });

    await createAuditLog({
      userId,
      entity: 'Account',
      entityId: id,
      action: AuditAction.DELETE,
      oldData: account,
      newData: null,
      ...auditInfo,
    });
  }

  async updateBalance(id: string, amount: Prisma.Decimal, operation: 'add' | 'subtract') {
    const account = await prisma.account.findUnique({ where: { id } });
    if (!account) return;

    const newBalance =
      operation === 'add'
        ? account.balance.plus(amount)
        : account.balance.minus(amount);

    await prisma.account.update({
      where: { id },
      data: { balance: newBalance },
    });
  }
}
