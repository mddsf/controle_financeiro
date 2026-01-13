import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { InvoiceController } from './invoice.controller.js';
import { InvoiceService } from './invoice.service.js';
import { authMiddleware } from '../../shared/middlewares/auth.middleware.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';

export async function invoiceRoutes(fastify: FastifyInstance) {
  const invoiceService = new InvoiceService();
  const invoiceController = new InvoiceController(invoiceService);

  // All routes require authentication
  fastify.addHook('preHandler', authMiddleware);

  // Get invoice by ID
  fastify.get('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    invoiceController.getById(request as AuthenticatedRequest, reply)
  );

  // Get invoice transactions
  fastify.get('/:id/transactions', (request: FastifyRequest, reply: FastifyReply) =>
    invoiceController.getTransactions(request as AuthenticatedRequest, reply)
  );

  // Pay invoice
  fastify.post('/:id/pay', (request: FastifyRequest, reply: FastifyReply) =>
    invoiceController.pay(request as AuthenticatedRequest, reply)
  );
}
