import { FastifyReply } from 'fastify';
import { CreditCardService } from './credit-card.service.js';
import { createCreditCardSchema, updateCreditCardSchema } from './credit-card.schema.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';
import { getClientInfo } from '../../shared/utils/audit.utils.js';

export class CreditCardController {
  constructor(private creditCardService: CreditCardService) {}

  async create(request: AuthenticatedRequest, reply: FastifyReply) {
    const data = createCreditCardSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    const creditCard = await this.creditCardService.createCreditCard(
      request.user.id,
      data,
      auditInfo
    );

    return reply.status(201).send(creditCard);
  }

  async list(request: AuthenticatedRequest, reply: FastifyReply) {
    const creditCards = await this.creditCardService.getCreditCardsByUserId(request.user.id);
    return reply.send(creditCards);
  }

  async getById(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    const creditCard = await this.creditCardService.getCreditCardById(id, request.user.id);

    if (!creditCard) {
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Cartão de crédito não encontrado',
      });
    }

    return reply.send(creditCard);
  }

  async update(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const data = updateCreditCardSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    try {
      const creditCard = await this.creditCardService.updateCreditCard(
        id,
        request.user.id,
        data,
        auditInfo
      );
      return reply.send(creditCard);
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
      await this.creditCardService.deleteCreditCard(id, request.user.id, auditInfo);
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

  async getInvoices(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    try {
      const invoices = await this.creditCardService.getInvoicesByCreditCardId(id, request.user.id);
      return reply.send(invoices);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao buscar faturas';
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message,
      });
    }
  }

  async getCurrentInvoice(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    try {
      const invoice = await this.creditCardService.getCurrentInvoice(id, request.user.id);
      return reply.send(invoice);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao buscar fatura atual';
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message,
      });
    }
  }
}
