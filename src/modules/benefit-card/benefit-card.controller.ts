import { FastifyReply } from 'fastify';
import { BenefitCardService } from './benefit-card.service.js';
import { createBenefitCardSchema, updateBenefitCardSchema, manualRechargeSchema } from './benefit-card.schema.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';
import { getClientInfo } from '../../shared/utils/audit.utils.js';

export class BenefitCardController {
  constructor(private benefitCardService: BenefitCardService) {}

  async create(request: AuthenticatedRequest, reply: FastifyReply) {
    const data = createBenefitCardSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    const benefitCard = await this.benefitCardService.createBenefitCard(
      request.user.id,
      data,
      auditInfo
    );

    return reply.status(201).send(benefitCard);
  }

  async list(request: AuthenticatedRequest, reply: FastifyReply) {
    const benefitCards = await this.benefitCardService.getBenefitCardsByUserId(request.user.id);
    return reply.send(benefitCards);
  }

  async getById(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    const benefitCard = await this.benefitCardService.getBenefitCardById(id, request.user.id);

    if (!benefitCard) {
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Cartão de benefícios não encontrado',
      });
    }

    return reply.send(benefitCard);
  }

  async update(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const data = updateBenefitCardSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    try {
      const benefitCard = await this.benefitCardService.updateBenefitCard(
        id,
        request.user.id,
        data,
        auditInfo
      );
      return reply.send(benefitCard);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar cartão';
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
      await this.benefitCardService.deleteBenefitCard(id, request.user.id, auditInfo);
      return reply.status(204).send();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao excluir cartão';
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message,
      });
    }
  }

  async recharge(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const data = manualRechargeSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    try {
      const benefitCard = await this.benefitCardService.manualRecharge(
        id,
        request.user.id,
        data.amount,
        auditInfo
      );
      return reply.send(benefitCard);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao recarregar cartão';
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message,
      });
    }
  }

  async getRecharges(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    try {
      const recharges = await this.benefitCardService.getRecharges(id, request.user.id);
      return reply.send(recharges);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao buscar recargas';
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message,
      });
    }
  }
}
