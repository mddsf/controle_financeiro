import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { RecurringController } from './recurring.controller.js';
import { RecurringService } from './recurring.service.js';
import { authMiddleware } from '../../shared/middlewares/auth.middleware.js';
import { workspaceMiddleware } from '../../shared/middlewares/workspace.middleware.js';
import { AuthenticatedRequest, WorkspaceRequest } from '../../shared/types/index.js';

export async function recurringRoutes(fastify: FastifyInstance) {
  const recurringService = new RecurringService();
  const recurringController = new RecurringController(recurringService);

  // All routes require authentication
  fastify.addHook('preHandler', authMiddleware);

  // List recurring transactions
  fastify.get(
    '/workspaces/:workspaceId/recurrings',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      recurringController.list(request as WorkspaceRequest, reply)
  );

  // Create recurring transaction
  fastify.post(
    '/workspaces/:workspaceId/recurrings',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      recurringController.create(request as WorkspaceRequest, reply)
  );

  // Get recurring transaction by ID
  fastify.get(
    '/workspaces/:workspaceId/recurrings/:id',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      recurringController.getById(request as WorkspaceRequest, reply)
  );

  // Update recurring transaction
  fastify.put(
    '/workspaces/:workspaceId/recurrings/:id',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      recurringController.update(request as WorkspaceRequest, reply)
  );

  // Delete recurring transaction
  fastify.delete(
    '/workspaces/:workspaceId/recurrings/:id',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      recurringController.delete(request as WorkspaceRequest, reply)
  );
}
