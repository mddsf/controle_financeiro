import { FastifyReply, FastifyRequest } from 'fastify';
import { AuthService } from './auth.service.js';
import { authConfig } from '../../config/auth.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';

export class AuthController {
  constructor(private authService: AuthService) {}

  async googleCallback(request: FastifyRequest, reply: FastifyReply) {
    const user = request.user as { id: string; email: string } | undefined;

    if (!user) {
      return reply.redirect(`${authConfig.frontendUrl}/auth/error?message=authentication_failed`);
    }

    const token = this.authService.generateToken({
      userId: user.id,
      email: user.email,
    });

    // Redirect to frontend with token
    return reply.redirect(`${authConfig.frontendUrl}/auth/callback?token=${token}`);
  }

  async logout(_request: FastifyRequest, reply: FastifyReply) {
    return reply.send({ message: 'Logout realizado com sucesso' });
  }

  async me(request: AuthenticatedRequest, reply: FastifyReply) {
    const user = await this.authService.getUserById(request.user.id);

    if (!user) {
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Usuário não encontrado',
      });
    }

    return reply.send(user);
  }
}
