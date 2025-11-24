import { prisma } from '../../config/database.js';
import { CreateCategoryInput, UpdateCategoryInput } from './category.schema.js';
import { createAuditLog } from '../../shared/utils/audit.utils.js';
import { AuditAction } from '../../shared/types/index.js';

export class CategoryService {
  async createCategory(
    workspaceId: string,
    userId: string,
    data: CreateCategoryInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const category = await prisma.category.create({
      data: {
        workspaceId,
        name: data.name,
        icon: data.icon,
        color: data.color || '#6b8e78',
      },
    });

    await createAuditLog({
      userId,
      entity: 'Category',
      entityId: category.id,
      action: AuditAction.CREATE,
      oldData: null,
      newData: category,
      ...auditInfo,
    });

    return category;
  }

  async getCategoriesByWorkspaceId(workspaceId: string) {
    return prisma.category.findMany({
      where: { workspaceId },
      orderBy: [{ isDefault: 'desc' }, { name: 'asc' }],
    });
  }

  async getCategoryById(id: string, workspaceId: string) {
    return prisma.category.findFirst({
      where: { id, workspaceId },
    });
  }

  async updateCategory(
    id: string,
    workspaceId: string,
    userId: string,
    data: UpdateCategoryInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const oldCategory = await prisma.category.findFirst({
      where: { id, workspaceId },
    });

    if (!oldCategory) {
      throw new Error('Categoria não encontrada');
    }

    const category = await prisma.category.update({
      where: { id },
      data,
    });

    await createAuditLog({
      userId,
      entity: 'Category',
      entityId: id,
      action: AuditAction.UPDATE,
      oldData: oldCategory,
      newData: category,
      ...auditInfo,
    });

    return category;
  }

  async deleteCategory(
    id: string,
    workspaceId: string,
    userId: string,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const category = await prisma.category.findFirst({
      where: { id, workspaceId },
    });

    if (!category) {
      throw new Error('Categoria não encontrada');
    }

    if (category.isDefault) {
      throw new Error('Não é possível excluir uma categoria padrão');
    }

    // Check if category is being used
    const transactionsCount = await prisma.transaction.count({
      where: { categoryId: id },
    });

    if (transactionsCount > 0) {
      throw new Error('Não é possível excluir uma categoria com transações associadas');
    }

    await prisma.category.delete({ where: { id } });

    await createAuditLog({
      userId,
      entity: 'Category',
      entityId: id,
      action: AuditAction.DELETE,
      oldData: category,
      newData: null,
      ...auditInfo,
    });
  }
}
