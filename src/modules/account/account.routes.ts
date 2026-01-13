import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { AccountController } from './account.controller.js';
import { AccountService } from './account.service.js';
import { authMiddleware } from '../../shared/middlewares/auth.middleware.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';

export async function accountRoutes(fastify: FastifyInstance) {
  const accountService = new AccountService();
  const accountController = new AccountController(accountService);

  // All routes require authentication
  fastify.addHook('preHandler', authMiddleware);

  // List accounts
  fastify.get('/', (request: FastifyRequest, reply: FastifyReply) =>
    accountController.list(request as AuthenticatedRequest, reply)
  );

  // Create account
  fastify.post('/', (request: FastifyRequest, reply: FastifyReply) =>
    accountController.create(request as AuthenticatedRequest, reply)
  );

  // Get account by ID
  fastify.get('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    accountController.getById(request as AuthenticatedRequest, reply)
  );

  // Update account
  fastify.put('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    accountController.update(request as AuthenticatedRequest, reply)
  );

  // Adjust balance
  fastify.patch('/:id/balance', (request: FastifyRequest, reply: FastifyReply) =>
    accountController.adjustBalance(request as AuthenticatedRequest, reply)
  );

  // Delete account
  fastify.delete('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    accountController.delete(request as AuthenticatedRequest, reply)
  );
}
