import { prisma } from '../../config/database.js';
import { UpdateUserInput } from './user.schema.js';
import { createAuditLog } from '../../shared/utils/audit.utils.js';
import { AuditAction } from '../../shared/types/index.js';

export class UserService {
  async getUserById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async updateUser(
    id: string,
    data: UpdateUserInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const oldUser = await prisma.user.findUnique({ where: { id } });

    const updatedUser = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    await createAuditLog({
      userId: id,
      entity: 'User',
      entityId: id,
      action: AuditAction.UPDATE,
      oldData: oldUser,
      newData: updatedUser,
      ...auditInfo,
    });

    return updatedUser;
  }

  async deleteUser(id: string, auditInfo: { ipAddress: string; userAgent: string }) {
    const user = await prisma.user.findUnique({ where: { id } });

    await prisma.user.delete({ where: { id } });

    await createAuditLog({
      userId: id,
      entity: 'User',
      entityId: id,
      action: AuditAction.DELETE,
      oldData: user,
      newData: null,
      ...auditInfo,
    });
  }

  async getUserWorkspaces(userId: string) {
    return prisma.workspaceMember.findMany({
      where: { userId },
      include: {
        workspace: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
