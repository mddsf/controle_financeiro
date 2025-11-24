import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { TransactionController } from './transaction.controller.js';
import { TransactionService } from './transaction.service.js';
import { authMiddleware } from '../../shared/middlewares/auth.middleware.js';
import { workspaceMiddleware } from '../../shared/middlewares/workspace.middleware.js';
import { AuthenticatedRequest, WorkspaceRequest } from '../../shared/types/index.js';

export async function transactionRoutes(fastify: FastifyInstance) {
  const transactionService = new TransactionService();
  const transactionController = new TransactionController(transactionService);

  // All routes require authentication
  fastify.addHook('preHandler', authMiddleware);

  // List transactions
  fastify.get(
    '/workspaces/:workspaceId/transactions',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      transactionController.list(request as WorkspaceRequest, reply)
  );

  // Create transaction
  fastify.post(
    '/workspaces/:workspaceId/transactions',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      transactionController.create(request as WorkspaceRequest, reply)
  );

  // Get transaction by ID
  fastify.get(
    '/workspaces/:workspaceId/transactions/:id',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      transactionController.getById(request as WorkspaceRequest, reply)
  );

  // Update transaction
  fastify.put(
    '/workspaces/:workspaceId/transactions/:id',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      transactionController.update(request as WorkspaceRequest, reply)
  );

  // Delete transaction
  fastify.delete(
    '/workspaces/:workspaceId/transactions/:id',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      transactionController.delete(request as WorkspaceRequest, reply)
  );
}
