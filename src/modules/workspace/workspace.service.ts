import { WorkspaceRole } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { CreateWorkspaceInput, UpdateWorkspaceInput } from './workspace.schema.js';
import { createAuditLog } from '../../shared/utils/audit.utils.js';
import { AuditAction } from '../../shared/types/index.js';

const DEFAULT_CATEGORIES = [
  { name: 'Alimentação', icon: 'utensils', color: '#ef4444' },
  { name: 'Transporte', icon: 'car', color: '#f59e0b' },
  { name: 'Moradia', icon: 'home', color: '#22c55e' },
  { name: 'Saúde', icon: 'heart-pulse', color: '#ec4899' },
  { name: 'Educação', icon: 'graduation-cap', color: '#8b5cf6' },
  { name: 'Lazer', icon: 'gamepad-2', color: '#06b6d4' },
  { name: 'Vestuário', icon: 'shirt', color: '#f97316' },
  { name: 'Serviços', icon: 'wrench', color: '#6366f1' },
  { name: 'Supermercado', icon: 'shopping-cart', color: '#10b981' },
  { name: 'Outros', icon: 'circle-ellipsis', color: '#6b7280' },
];

export class WorkspaceService {
  async createWorkspace(
    userId: string,
    data: CreateWorkspaceInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const workspace = await prisma.workspace.create({
      data: {
        name: data.name,
        description: data.description,
        color: data.color || '#0a2e1c',
        icon: data.icon || 'wallet',
        members: {
          create: {
            userId,
            role: WorkspaceRole.OWNER,
          },
        },
        categories: {
          create: DEFAULT_CATEGORIES.map((cat) => ({
            ...cat,
            isDefault: true,
          })),
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    await createAuditLog({
      userId,
      entity: 'Workspace',
      entityId: workspace.id,
      action: AuditAction.CREATE,
      oldData: null,
      newData: workspace,
      ...auditInfo,
    });

    return workspace;
  }

  async getWorkspacesByUserId(userId: string) {
    const memberships = await prisma.workspaceMember.findMany({
      where: { userId },
      include: {
        workspace: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return memberships.map((m) => ({
      ...m.workspace,
      role: m.role,
    }));
  }

  async getWorkspaceById(workspaceId: string, userId: string) {
    const membership = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId,
          workspaceId,
        },
      },
      include: {
        workspace: {
          include: {
            members: {
              include: {
                user: {
                  select: {
                    id: true,
                    email: true,
                    name: true,
                    avatarUrl: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!membership) {
      return null;
    }

    return {
      ...membership.workspace,
      role: membership.role,
    };
  }

  async updateWorkspace(
    workspaceId: string,
    userId: string,
    data: UpdateWorkspaceInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const oldWorkspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
    });

    const workspace = await prisma.workspace.update({
      where: { id: workspaceId },
      data,
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    await createAuditLog({
      userId,
      entity: 'Workspace',
      entityId: workspace.id,
      action: AuditAction.UPDATE,
      oldData: oldWorkspace,
      newData: workspace,
      ...auditInfo,
    });

    return workspace;
  }

  async deleteWorkspace(
    workspaceId: string,
    userId: string,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
    });

    await prisma.workspace.delete({
      where: { id: workspaceId },
    });

    await createAuditLog({
      userId,
      entity: 'Workspace',
      entityId: workspaceId,
      action: AuditAction.DELETE,
      oldData: workspace,
      newData: null,
      ...auditInfo,
    });
  }

  async addMember(
    workspaceId: string,
    email: string,
    role: WorkspaceRole,
    userId: string,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    const existingMember = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: user.id,
          workspaceId,
        },
      },
    });

    if (existingMember) {
      throw new Error('Usuário já é membro deste workspace');
    }

    const member = await prisma.workspaceMember.create({
      data: {
        userId: user.id,
        workspaceId,
        role,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });

    await createAuditLog({
      userId,
      entity: 'WorkspaceMember',
      entityId: member.id,
      action: AuditAction.CREATE,
      oldData: null,
      newData: member,
      ...auditInfo,
    });

    return member;
  }

  async removeMember(
    workspaceId: string,
    memberId: string,
    userId: string,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const member = await prisma.workspaceMember.findUnique({
      where: { id: memberId },
    });

    if (!member || member.workspaceId !== workspaceId) {
      throw new Error('Membro não encontrado');
    }

    if (member.role === WorkspaceRole.OWNER) {
      throw new Error('Não é possível remover o proprietário do workspace');
    }

    await prisma.workspaceMember.delete({
      where: { id: memberId },
    });

    await createAuditLog({
      userId,
      entity: 'WorkspaceMember',
      entityId: memberId,
      action: AuditAction.DELETE,
      oldData: member,
      newData: null,
      ...auditInfo,
    });
  }

  async getMemberRole(workspaceId: string, userId: string): Promise<WorkspaceRole | null> {
    const member = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId,
          workspaceId,
        },
      },
    });

    return member?.role || null;
  }
}
