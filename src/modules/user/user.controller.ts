import { FastifyReply, FastifyRequest } from 'fastify';
import { UserService } from './user.service.js';
import { updateUserSchema } from './user.schema.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';
import { getClientInfo } from '../../shared/utils/audit.utils.js';

export class UserController {
  constructor(private userService: UserService) {}

  async getProfile(request: AuthenticatedRequest, reply: FastifyReply) {
    const user = await this.userService.getUserById(request.user.id);

    if (!user) {
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Usuário não encontrado',
      });
    }

    return reply.send(user);
  }

  async updateProfile(request: AuthenticatedRequest, reply: FastifyReply) {
    const data = updateUserSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    const user = await this.userService.updateUser(request.user.id, data, auditInfo);

    return reply.send(user);
  }

  async deleteProfile(request: AuthenticatedRequest, reply: FastifyReply) {
    const auditInfo = getClientInfo(request);

    await this.userService.deleteUser(request.user.id, auditInfo);

    return reply.status(204).send();
  }

  async getWorkspaces(request: AuthenticatedRequest, reply: FastifyReply) {
    const memberships = await this.userService.getUserWorkspaces(request.user.id);

    return reply.send(memberships.map((m) => ({
      ...m.workspace,
      role: m.role,
    })));
  }
}
