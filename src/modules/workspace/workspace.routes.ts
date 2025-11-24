import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { WorkspaceController } from './workspace.controller.js';
import { WorkspaceService } from './workspace.service.js';
import { authMiddleware } from '../../shared/middlewares/auth.middleware.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';

export async function workspaceRoutes(fastify: FastifyInstance) {
  const workspaceService = new WorkspaceService();
  const workspaceController = new WorkspaceController(workspaceService);

  // All routes require authentication
  fastify.addHook('preHandler', authMiddleware);

  // List workspaces
  fastify.get('/', (request: FastifyRequest, reply: FastifyReply) =>
    workspaceController.list(request as AuthenticatedRequest, reply)
  );

  // Create workspace
  fastify.post('/', (request: FastifyRequest, reply: FastifyReply) =>
    workspaceController.create(request as AuthenticatedRequest, reply)
  );

  // Get workspace by ID
  fastify.get('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    workspaceController.getById(request as AuthenticatedRequest, reply)
  );

  // Update workspace
  fastify.put('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    workspaceController.update(request as AuthenticatedRequest, reply)
  );

  // Delete workspace
  fastify.delete('/:id', (request: FastifyRequest, reply: FastifyReply) =>
    workspaceController.delete(request as AuthenticatedRequest, reply)
  );

  // Add member to workspace
  fastify.post('/:id/members', (request: FastifyRequest, reply: FastifyReply) =>
    workspaceController.addMember(request as AuthenticatedRequest, reply)
  );

  // Remove member from workspace
  fastify.delete('/:id/members/:memberId', (request: FastifyRequest, reply: FastifyReply) =>
    workspaceController.removeMember(request as AuthenticatedRequest, reply)
  );
}
