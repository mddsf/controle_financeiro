import { FastifyReply } from 'fastify';
import { InstallmentPlanService } from './installment-plan.service.js';
import { createInstallmentPlanSchema, updateInstallmentPlanSchema } from './installment-plan.schema.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';
import { getClientInfo } from '../../shared/utils/audit.utils.js';

export class InstallmentPlanController {
  constructor(private installmentPlanService: InstallmentPlanService) {}

  async create(request: AuthenticatedRequest, reply: FastifyReply) {
    const data = createInstallmentPlanSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    const installmentPlan = await this.installmentPlanService.createInstallmentPlan(
      request.user.id,
      data,
      auditInfo
    );

    return reply.status(201).send(installmentPlan);
  }

  async list(request: AuthenticatedRequest, reply: FastifyReply) {
    const installmentPlans = await this.installmentPlanService.getInstallmentPlansByUserId(request.user.id);
    return reply.send(installmentPlans);
  }

  async getById(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    const installmentPlan = await this.installmentPlanService.getInstallmentPlanById(id, request.user.id);

    if (!installmentPlan) {
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Crediário não encontrado',
      });
    }

    return reply.send(installmentPlan);
  }

  async update(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const data = updateInstallmentPlanSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    try {
      const installmentPlan = await this.installmentPlanService.updateInstallmentPlan(
        id,
        request.user.id,
        data,
        auditInfo
      );
      return reply.send(installmentPlan);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar crediário';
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
      await this.installmentPlanService.deleteInstallmentPlan(id, request.user.id, auditInfo);
      return reply.status(204).send();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao excluir crediário';
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message,
      });
    }
  }
}
