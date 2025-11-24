import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import { authMiddleware } from '../../shared/middlewares/auth.middleware.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';

export async function userRoutes(fastify: FastifyInstance) {
  const userService = new UserService();
  const userController = new UserController(userService);

  // All routes require authentication
  fastify.addHook('preHandler', authMiddleware);

  // Get current user profile
  fastify.get('/me', (request: FastifyRequest, reply: FastifyReply) =>
    userController.getProfile(request as AuthenticatedRequest, reply)
  );

  // Update user profile
  fastify.put('/me', (request: FastifyRequest, reply: FastifyReply) =>
    userController.updateProfile(request as AuthenticatedRequest, reply)
  );

  // Delete user account
  fastify.delete('/me', (request: FastifyRequest, reply: FastifyReply) =>
    userController.deleteProfile(request as AuthenticatedRequest, reply)
  );

  // Get user's workspaces
  fastify.get('/me/workspaces', (request: FastifyRequest, reply: FastifyReply) =>
    userController.getWorkspaces(request as AuthenticatedRequest, reply)
  );
}
