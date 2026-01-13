import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import fastifyPassport from '@fastify/passport';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { googleStrategy } from './strategies/google.strategy.js';
import { authMiddleware } from '../../shared/middlewares/auth.middleware.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';

export async function authRoutes(fastify: FastifyInstance) {
  const authService = new AuthService(fastify);
  const authController = new AuthController(authService);

  // Initialize Passport
  await fastify.register(fastifyPassport.initialize());
  fastifyPassport.use('google', googleStrategy);

  // Google OAuth routes with rate limiting
  fastify.get(
    '/google',
    {
      config: {
        rateLimit: {
          max: 10,
          timeWindow: '1 minute',
        },
      },
    },
    fastifyPassport.authenticate('google', {
      scope: ['profile', 'email'],
      session: false,
    })
  );

  fastify.get(
    '/google/callback',
    {
      preValidation: fastifyPassport.authenticate('google', {
        session: false,
        failureRedirect: '/auth/error',
      }),
    },
    (request: FastifyRequest, reply: FastifyReply) => authController.googleCallback(request, reply)
  );

  // Logout
  fastify.post('/logout', (request: FastifyRequest, reply: FastifyReply) =>
    authController.logout(request, reply)
  );

  // Get current user
  fastify.get(
    '/me',
    { preHandler: authMiddleware },
    (request: FastifyRequest, reply: FastifyReply) =>
      authController.me(request as AuthenticatedRequest, reply)
  );

  // Auth error handler
  fastify.get('/error', async (_request: FastifyRequest, reply: FastifyReply) => {
    return reply.status(401).send({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Falha na autenticação',
    });
  });
}
