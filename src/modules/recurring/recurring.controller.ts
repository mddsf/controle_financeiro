import { FastifyReply } from 'fastify';
import { RecurringService } from './recurring.service.js';
import { createRecurringSchema, updateRecurringSchema } from './recurring.schema.js';
import { WorkspaceRequest } from '../../shared/types/index.js';
import { getClientInfo } from '../../shared/utils/audit.utils.js';

export class RecurringController {
  constructor(private recurringService: RecurringService) {}

  async create(request: WorkspaceRequest, reply: FastifyReply) {
    const data = createRecurringSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    const recurring = await this.recurringService.createRecurring(
      request.workspaceId,
      request.user.id,
      data,
      auditInfo
    );

    return reply.status(201).send(recurring);
  }

  async list(request: WorkspaceRequest, reply: FastifyReply) {
    const recurrings = await this.recurringService.getRecurringsByWorkspaceId(request.workspaceId);
    return reply.send(recurrings);
  }

  async getById(request: WorkspaceRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    const recurring = await this.recurringService.getRecurringById(id, request.workspaceId);

    if (!recurring) {
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Transação recorrente não encontrada',
      });
    }

    return reply.send(recurring);
  }

  async update(request: WorkspaceRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const data = updateRecurringSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    try {
      const recurring = await this.recurringService.updateRecurring(
        id,
        request.workspaceId,
        request.user.id,
        data,
        auditInfo
      );
      return reply.send(recurring);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar transação recorrente';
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
      await this.recurringService.deleteRecurring(
        id,
        request.workspaceId,
        request.user.id,
        auditInfo
      );
      return reply.status(204).send();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao excluir transação recorrente';
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message,
      });
    }
  }
}
