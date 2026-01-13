import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { InstallmentPlanController } from './installment-plan.controller.js';
import { InstallmentPlanService } from './installment-plan.service.js';
import { authMiddleware } from '../../shared/middlewares/auth.middleware.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';

export async function installmentPlanRoutes(fastify: FastifyInstance) {
  const installmentPlanService = new InstallmentPlanService();
  const installmentPlanController = new InstallmentPlanController(installmentPlanService);

  // All routes require authentication
  fastify.addHook('preHandler', authMiddleware);

  // List installment plans
  fastify.get('/', (request: FastifyRequest, reply: FastifyReply) =>
    installmentPlanController.list(request as AuthenticatedRequest, reply)
  );

  // Create installment plan
  fastify.post('/', (request: FastifyRequest, reply: FastifyReply) =>
    installmentPlanController.create(request as AuthenticatedRequest, reply)
  );

  // Get installment plan by ID
  fastify.get('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    installmentPlanController.getById(request as AuthenticatedRequest, reply)
  );

  // Update installment plan
  fastify.put('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    installmentPlanController.update(request as AuthenticatedRequest, reply)
  );

  // Delete installment plan
  fastify.delete('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    installmentPlanController.delete(request as AuthenticatedRequest, reply)
  );
}
