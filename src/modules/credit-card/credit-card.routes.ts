import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { CreditCardController } from './credit-card.controller.js';
import { CreditCardService } from './credit-card.service.js';
import { authMiddleware } from '../../shared/middlewares/auth.middleware.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';

export async function creditCardRoutes(fastify: FastifyInstance) {
  const creditCardService = new CreditCardService();
  const creditCardController = new CreditCardController(creditCardService);

  // All routes require authentication
  fastify.addHook('preHandler', authMiddleware);

  // List credit cards
  fastify.get('/', (request: FastifyRequest, reply: FastifyReply) =>
    creditCardController.list(request as AuthenticatedRequest, reply)
  );

  // Create credit card
  fastify.post('/', (request: FastifyRequest, reply: FastifyReply) =>
    creditCardController.create(request as AuthenticatedRequest, reply)
  );

  // Get credit card by ID
  fastify.get('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    creditCardController.getById(request as AuthenticatedRequest, reply)
  );

  // Update credit card
  fastify.put('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    creditCardController.update(request as AuthenticatedRequest, reply)
  );

  // Delete credit card
  fastify.delete('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    creditCardController.delete(request as AuthenticatedRequest, reply)
  );

  // Get credit card invoices
  fastify.get('/:id/invoices', (request: FastifyRequest, reply: FastifyReply) =>
    creditCardController.getInvoices(request as AuthenticatedRequest, reply)
  );

  // Get current invoice
  fastify.get('/:id/invoices/current', (request: FastifyRequest, reply: FastifyReply) =>
    creditCardController.getCurrentInvoice(request as AuthenticatedRequest, reply)
  );
}
