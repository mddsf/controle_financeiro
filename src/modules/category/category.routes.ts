import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { CategoryController } from './category.controller.js';
import { CategoryService } from './category.service.js';
import { authMiddleware } from '../../shared/middlewares/auth.middleware.js';
import { workspaceMiddleware } from '../../shared/middlewares/workspace.middleware.js';
import { AuthenticatedRequest, WorkspaceRequest } from '../../shared/types/index.js';

export async function categoryRoutes(fastify: FastifyInstance) {
  const categoryService = new CategoryService();
  const categoryController = new CategoryController(categoryService);

  // All routes require authentication and workspace access
  fastify.addHook('preHandler', authMiddleware);

  // List categories
  fastify.get(
    '/workspaces/:workspaceId/categories',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      categoryController.list(request as WorkspaceRequest, reply)
  );

  // Create category
  fastify.post(
    '/workspaces/:workspaceId/categories',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      categoryController.create(request as WorkspaceRequest, reply)
  );

  // Get category by ID
  fastify.get(
    '/workspaces/:workspaceId/categories/:id',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      categoryController.getById(request as WorkspaceRequest, reply)
  );

  // Update category
  fastify.put(
    '/workspaces/:workspaceId/categories/:id',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      categoryController.update(request as WorkspaceRequest, reply)
  );

  // Delete category
  fastify.delete(
    '/workspaces/:workspaceId/categories/:id',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      categoryController.delete(request as WorkspaceRequest, reply)
  );
}
