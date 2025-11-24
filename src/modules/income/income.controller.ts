import { FastifyReply } from 'fastify';
import { IncomeService } from './income.service.js';
import { createIncomeSchema, updateIncomeSchema } from './income.schema.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';
import { getClientInfo } from '../../shared/utils/audit.utils.js';

export class IncomeController {
  constructor(private incomeService: IncomeService) {}

  async create(request: AuthenticatedRequest, reply: FastifyReply) {
    const data = createIncomeSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    const income = await this.incomeService.createIncome(
      request.user.id,
      data,
      auditInfo
    );

    return reply.status(201).send(income);
  }

  async list(request: AuthenticatedRequest, reply: FastifyReply) {
    const incomes = await this.incomeService.getIncomesByUserId(request.user.id);
    return reply.send(incomes);
  }

  async getById(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    const income = await this.incomeService.getIncomeById(id, request.user.id);

    if (!income) {
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Receita não encontrada',
      });
    }

    return reply.send(income);
  }

  async update(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const data = updateIncomeSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    try {
      const income = await this.incomeService.updateIncome(
        id,
        request.user.id,
        data,
        auditInfo
      );
      return reply.send(income);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar receita';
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
      await this.incomeService.deleteIncome(id, request.user.id, auditInfo);
      return reply.status(204).send();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao excluir receita';
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message,
      });
    }
  }
}
