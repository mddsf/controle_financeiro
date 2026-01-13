import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { IncomeController } from './income.controller.js';
import { IncomeService } from './income.service.js';
import { authMiddleware } from '../../shared/middlewares/auth.middleware.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';

export async function incomeRoutes(fastify: FastifyInstance) {
  const incomeService = new IncomeService();
  const incomeController = new IncomeController(incomeService);

  // All routes require authentication
  fastify.addHook('preHandler', authMiddleware);

  // List incomes
  fastify.get('/', (request: FastifyRequest, reply: FastifyReply) =>
    incomeController.list(request as AuthenticatedRequest, reply)
  );

  // Create income
  fastify.post('/', (request: FastifyRequest, reply: FastifyReply) =>
    incomeController.create(request as AuthenticatedRequest, reply)
  );

  // Get income by ID
  fastify.get('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    incomeController.getById(request as AuthenticatedRequest, reply)
  );

  // Update income
  fastify.put('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    incomeController.update(request as AuthenticatedRequest, reply)
  );

  // Delete income
  fastify.delete('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    incomeController.delete(request as AuthenticatedRequest, reply)
  );
}
