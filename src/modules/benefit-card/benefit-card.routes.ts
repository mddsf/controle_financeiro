import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { BenefitCardController } from './benefit-card.controller.js';
import { BenefitCardService } from './benefit-card.service.js';
import { authMiddleware } from '../../shared/middlewares/auth.middleware.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';

export async function benefitCardRoutes(fastify: FastifyInstance) {
  const benefitCardService = new BenefitCardService();
  const benefitCardController = new BenefitCardController(benefitCardService);

  // All routes require authentication
  fastify.addHook('preHandler', authMiddleware);

  // List benefit cards
  fastify.get('/', (request: FastifyRequest, reply: FastifyReply) =>
    benefitCardController.list(request as AuthenticatedRequest, reply)
  );

  // Create benefit card
  fastify.post('/', (request: FastifyRequest, reply: FastifyReply) =>
    benefitCardController.create(request as AuthenticatedRequest, reply)
  );

  // Get benefit card by ID
  fastify.get('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    benefitCardController.getById(request as AuthenticatedRequest, reply)
  );

  // Update benefit card
  fastify.put('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    benefitCardController.update(request as AuthenticatedRequest, reply)
  );

  // Delete benefit card
  fastify.delete('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    benefitCardController.delete(request as AuthenticatedRequest, reply)
  );

  // Manual recharge
  fastify.post('/:id/recharge', (request: FastifyRequest, reply: FastifyReply) =>
    benefitCardController.recharge(request as AuthenticatedRequest, reply)
  );

  // Get recharges history
  fastify.get('/:id/recharges', (request: FastifyRequest, reply: FastifyReply) =>
    benefitCardController.getRecharges(request as AuthenticatedRequest, reply)
  );
}
