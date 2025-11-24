import { FastifyReply } from 'fastify';
import { CategoryService } from './category.service.js';
import { createCategorySchema, updateCategorySchema } from './category.schema.js';
import { WorkspaceRequest } from '../../shared/types/index.js';
import { getClientInfo } from '../../shared/utils/audit.utils.js';

export class CategoryController {
  constructor(private categoryService: CategoryService) {}

  async create(request: WorkspaceRequest, reply: FastifyReply) {
    const data = createCategorySchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    const category = await this.categoryService.createCategory(
      request.workspaceId,
      request.user.id,
      data,
      auditInfo
    );

    return reply.status(201).send(category);
  }

  async list(request: WorkspaceRequest, reply: FastifyReply) {
    const categories = await this.categoryService.getCategoriesByWorkspaceId(request.workspaceId);
    return reply.send(categories);
  }

  async getById(request: WorkspaceRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    const category = await this.categoryService.getCategoryById(id, request.workspaceId);

    if (!category) {
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Categoria não encontrada',
      });
    }

    return reply.send(category);
  }

  async update(request: WorkspaceRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const data = updateCategorySchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    try {
      const category = await this.categoryService.updateCategory(
        id,
        request.workspaceId,
        request.user.id,
        data,
        auditInfo
      );
      return reply.send(category);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar categoria';
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message,
      });
    }
  }

  async delete(request: WorkspaceRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const auditInfo = getClientInfo(request);

    try {
      await this.categoryService.deleteCategory(
        id,
        request.workspaceId,
        request.user.id,
        auditInfo
      );
      return reply.status(204).send();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao excluir categoria';
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message,
      });
    }
  }
}
