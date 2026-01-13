import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { LocationController } from './location.controller.js';
import { LocationService } from './location.service.js';
import { authMiddleware } from '../../shared/middlewares/auth.middleware.js';
import { workspaceMiddleware } from '../../shared/middlewares/workspace.middleware.js';
import { AuthenticatedRequest, WorkspaceRequest } from '../../shared/types/index.js';

export async function locationRoutes(fastify: FastifyInstance) {
  const locationService = new LocationService();
  const locationController = new LocationController(locationService);

  // All routes require authentication
  fastify.addHook('preHandler', authMiddleware);

  // List locations
  fastify.get(
    '/workspaces/:workspaceId/locations',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      locationController.list(request as WorkspaceRequest, reply)
  );

  // Search locations (autocomplete)
  fastify.get(
    '/workspaces/:workspaceId/locations/search',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      locationController.search(request as WorkspaceRequest, reply)
  );

  // Create location
  fastify.post(
    '/workspaces/:workspaceId/locations',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      locationController.create(request as WorkspaceRequest, reply)
  );

  // Get location by ID
  fastify.get(
    '/workspaces/:workspaceId/locations/:id',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      locationController.getById(request as WorkspaceRequest, reply)
  );

  // Update location
  fastify.put(
    '/workspaces/:workspaceId/locations/:id',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      locationController.update(request as WorkspaceRequest, reply)
  );

  // Delete location
  fastify.delete(
    '/workspaces/:workspaceId/locations/:id',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      locationController.delete(request as WorkspaceRequest, reply)
  );

  // Get location name history
  fastify.get(
    '/workspaces/:workspaceId/locations/:id/history',
    { preHandler: (req, rep) => workspaceMiddleware(req as AuthenticatedRequest, rep) },
    (request: FastifyRequest, reply: FastifyReply) =>
      locationController.getHistory(request as WorkspaceRequest, reply)
  );
}
