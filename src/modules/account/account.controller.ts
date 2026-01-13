import { FastifyReply } from 'fastify';
import { AccountService } from './account.service.js';
import { createAccountSchema, updateAccountSchema, adjustBalanceSchema } from './account.schema.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';
import { getClientInfo } from '../../shared/utils/audit.utils.js';

export class AccountController {
  constructor(private accountService: AccountService) {}

  async create(request: AuthenticatedRequest, reply: FastifyReply) {
    const data = createAccountSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    const account = await this.accountService.createAccount(
      request.user.id,
      data,
      auditInfo
    );

    return reply.status(201).send(account);
  }

  async list(request: AuthenticatedRequest, reply: FastifyReply) {
    const accounts = await this.accountService.getAccountsByUserId(request.user.id);
    return reply.send(accounts);
  }

  async getById(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    const account = await this.accountService.getAccountById(id, request.user.id);

    if (!account) {
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Conta não encontrada',
      });
    }

    return reply.send(account);
  }

  async update(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const data = updateAccountSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    try {
      const account = await this.accountService.updateAccount(
        id,
        request.user.id,
        data,
        auditInfo
      );
      return reply.send(account);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar conta';
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message,
      });
    }
  }

  async adjustBalance(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const data = adjustBalanceSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    try {
      const account = await this.accountService.adjustBalance(
        id,
        request.user.id,
        data.balance,
        auditInfo
      );
      return reply.send(account);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao ajustar saldo';
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message,
      });
    }
  }

  async delete(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const auditInfo = getClientInfo(request);

    try {
      await this.accountService.deleteAccount(id, request.user.id, auditInfo);
      return reply.status(204).send();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao excluir conta';
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message,
      });
    }
  }
}
