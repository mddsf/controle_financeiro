import { FastifyReply } from 'fastify';
import { InvoiceService } from './invoice.service.js';
import { payInvoiceSchema } from './invoice.schema.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';
import { getClientInfo } from '../../shared/utils/audit.utils.js';

export class InvoiceController {
  constructor(private invoiceService: InvoiceService) {}

  async getById(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    const invoice = await this.invoiceService.getInvoiceById(id);

    if (!invoice) {
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Fatura não encontrada',
      });
    }

    if (invoice.creditCard.userId !== request.user.id) {
      return reply.status(403).send({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Fatura não pertence a você',
      });
    }

    return reply.send(invoice);
  }

  async getTransactions(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    const invoice = await this.invoiceService.getInvoiceById(id);

    if (!invoice) {
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Fatura não encontrada',
      });
    }

    if (invoice.creditCard.userId !== request.user.id) {
      return reply.status(403).send({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Fatura não pertence a você',
      });
    }

    const transactions = await this.invoiceService.getInvoiceTransactions(id);
    return reply.send(transactions);
  }

  async pay(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const data = payInvoiceSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    try {
      const invoice = await this.invoiceService.payInvoice(
        id,
        request.user.id,
        data.amount,
        data.paymentMethod,
        auditInfo
      );
      return reply.send(invoice);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao pagar fatura';
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message,
      });
    }
  }
}
