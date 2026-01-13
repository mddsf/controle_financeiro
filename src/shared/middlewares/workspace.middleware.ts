import { FastifyReply } from 'fastify';
import { prisma } from '../../config/database.js';
import { AuthenticatedRequest, WorkspaceRequest } from '../types/index.js';

export async function workspaceMiddleware(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  const workspaceId = (request.params as { workspaceId?: string }).workspaceId;

  if (!workspaceId) {
    return reply.status(400).send({
      statusCode: 400,
      error: 'Bad Request',
      message: 'ID do workspace não fornecido',
    });
  }

  const membership = await prisma.workspaceMember.findUnique({
    where: {
      userId_workspaceId: {
        userId: request.user.id,
        workspaceId,
      },
    },
    include: {
      workspace: true,
    },
  });

  if (!membership) {
    return reply.status(403).send({
      statusCode: 403,
      error: 'Forbidden',
      message: 'Você não tem acesso a este workspace',
    });
  }

  (request as WorkspaceRequest).workspace = membership.workspace;
  (request as WorkspaceRequest).workspaceId = workspaceId;
}

export function requireWorkspaceRole(roles: string[]) {
  return async function (
    request: AuthenticatedRequest,
    reply: FastifyReply
  ): Promise<void> {
    const workspaceId = (request.params as { workspaceId?: string }).workspaceId;

    if (!workspaceId) {
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message: 'ID do workspace não fornecido',
      });
    }

    const membership = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: request.user.id,
          workspaceId,
        },
      },
      include: {
        workspace: true,
      },
    });

    if (!membership) {
      return reply.status(403).send({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Você não tem acesso a este workspace',
      });
    }

    if (!roles.includes(membership.role)) {
      return reply.status(403).send({
        statusCode: 403,
        error: 'Forbidden',
        message: 'Você não tem permissão para esta ação',
      });
    }

    (request as WorkspaceRequest).workspace = membership.workspace;
    (request as WorkspaceRequest).workspaceId = workspaceId;
  };
}
