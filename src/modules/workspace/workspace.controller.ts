import { FastifyReply } from 'fastify';
import { WorkspaceService } from './workspace.service.js';
import { createWorkspaceSchema, updateWorkspaceSchema, addMemberSchema } from './workspace.schema.js';
import { AuthenticatedRequest } from '../../shared/types/index.js';
import { getClientInfo } from '../../shared/utils/audit.utils.js';
import { WorkspaceRole } from '@prisma/client';

export class WorkspaceController {
  constructor(private workspaceService: WorkspaceService) {}

  async create(request: AuthenticatedRequest, reply: FastifyReply) {
    const data = createWorkspaceSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    const workspace = await this.workspaceService.createWorkspace(
      request.user.id,
      data,
      auditInfo
    );

    return reply.status(201).send(workspace);
  }

  async list(request: AuthenticatedRequest, reply: FastifyReply) {
    const workspaces = await this.workspaceService.getWorkspacesByUserId(request.user.id);
    return reply.send(workspaces);
  }

  async getById(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    const workspace = await this.workspaceService.getWorkspaceById(id, request.user.id);

    if (!workspace) {
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Workspace não encontrado ou você não tem acesso',
      });
    }

    return reply.send(workspace);
  }

  async update(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const data = updateWorkspaceSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    const role = await this.workspaceService.getMemberRole(id, request.user.id);

    if (!role || ![WorkspaceRole.OWNER, WorkspaceRole.ADMIN].includes(role)) {
      return reply.status(403).send({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Você não tem permissão para atualizar este workspace',
      });
    }

    const workspace = await this.workspaceService.updateWorkspace(
      id,
      request.user.id,
      data,
      auditInfo
    );

    return reply.send(workspace);
  }

  async delete(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const auditInfo = getClientInfo(request);

    const role = await this.workspaceService.getMemberRole(id, request.user.id);

    if (role !== WorkspaceRole.OWNER) {
      return reply.status(403).send({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Apenas o proprietário pode excluir o workspace',
      });
    }

    await this.workspaceService.deleteWorkspace(id, request.user.id, auditInfo);

    return reply.status(204).send();
  }

  async addMember(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const data = addMemberSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    const role = await this.workspaceService.getMemberRole(id, request.user.id);

    if (!role || ![WorkspaceRole.OWNER, WorkspaceRole.ADMIN].includes(role)) {
      return reply.status(403).send({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Você não tem permissão para adicionar membros',
      });
    }

    try {
      const member = await this.workspaceService.addMember(
        id,
        data.email,
        data.role as WorkspaceRole,
        request.user.id,
        auditInfo
      );

      return reply.status(201).send(member);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao adicionar membro';
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message,
      });
    }
  }

  async removeMember(request: AuthenticatedRequest, reply: FastifyReply) {
    const { id, memberId } = request.params as { id: string; memberId: string };
    const auditInfo = getClientInfo(request);

    const role = await this.workspaceService.getMemberRole(id, request.user.id);

    if (!role || ![WorkspaceRole.OWNER, WorkspaceRole.ADMIN].includes(role)) {
      return reply.status(403).send({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Você não tem permissão para remover membros',
      });
    }

    try {
      await this.workspaceService.removeMember(id, memberId, request.user.id, auditInfo);
      return reply.status(204).send();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao remover membro';
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message,
      });
    }
  }
}
