import { FastifyReply } from 'fastify';
import { TransactionService } from './transaction.service.js';
import { createTransactionSchema, updateTransactionSchema, listTransactionsSchema } from './transaction.schema.js';
import { WorkspaceRequest } from '../../shared/types/index.js';
import { getClientInfo } from '../../shared/utils/audit.utils.js';

export class TransactionController {
  constructor(private transactionService: TransactionService) {}

  async create(request: WorkspaceRequest, reply: FastifyReply) {
    const data = createTransactionSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    const transaction = await this.transactionService.createTransaction(
      request.workspaceId,
      request.user.id,
      data,
      auditInfo
    );

    return reply.status(201).send(transaction);
  }

  async list(request: WorkspaceRequest, reply: FastifyReply) {
    const filters = listTransactionsSchema.parse(request.query);
    const transactions = await this.transactionService.getTransactionsByWorkspaceId(
      request.workspaceId,
      filters
    );
    return reply.send(transactions);
  }

  async getById(request: WorkspaceRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    const transaction = await this.transactionService.getTransactionById(id, request.workspaceId);

    if (!transaction) {
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Transação não encontrada',
      });
    }

    return reply.send(transaction);
  }

  async update(request: WorkspaceRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const data = updateTransactionSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    try {
      const transaction = await this.transactionService.updateTransaction(
        id,
        request.workspaceId,
        request.user.id,
        data,
        auditInfo
      );
      return reply.send(transaction);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar transação';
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
      await this.transactionService.deleteTransaction(
        id,
        request.workspaceId,
        request.user.id,
        auditInfo
      );
      return reply.status(204).send();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao excluir transação';
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message,
      });
    }
  }
}
