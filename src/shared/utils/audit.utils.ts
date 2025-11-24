import { prisma } from '../../config/database.js';
import { AuditAction } from '../types/index.js';

interface AuditLogParams {
  userId: string;
  entity: string;
  entityId: string;
  action: AuditAction;
  oldData?: object | null;
  newData?: object | null;
  ipAddress?: string;
  userAgent?: string;
}

export async function createAuditLog(params: AuditLogParams): Promise<void> {
  await prisma.auditLog.create({
    data: {
      userId: params.userId,
      entity: params.entity,
      entityId: params.entityId,
      action: params.action,
      oldData: params.oldData || undefined,
      newData: params.newData || undefined,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    },
  });
}

export function getClientInfo(request: { ip?: string; headers: { 'user-agent'?: string } }): {
  ipAddress: string;
  userAgent: string;
} {
  return {
    ipAddress: request.ip || 'unknown',
    userAgent: request.headers['user-agent'] || 'unknown',
  };
}
