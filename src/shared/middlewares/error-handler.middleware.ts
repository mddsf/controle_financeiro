import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { logger } from '../utils/logger.js';

export function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
): void {
  logger.error({
    err: error,
    url: request.url,
    method: request.method,
  });

  // Zod validation errors
  if (error instanceof ZodError) {
    reply.status(400).send({
      statusCode: 400,
      error: 'Validation Error',
      message: 'Dados inválidos',
      details: error.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // Prisma errors
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        reply.status(409).send({
          statusCode: 409,
          error: 'Conflict',
          message: 'Registro duplicado. Este item já existe.',
        });
        return;
      case 'P2025':
        reply.status(404).send({
          statusCode: 404,
          error: 'Not Found',
          message: 'Registro não encontrado.',
        });
        return;
      case 'P2003':
        reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: 'Referência inválida. Verifique os dados relacionados.',
        });
        return;
      default:
        reply.status(500).send({
          statusCode: 500,
          error: 'Database Error',
          message: 'Erro ao processar operação no banco de dados.',
        });
        return;
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    reply.status(400).send({
      statusCode: 400,
      error: 'Validation Error',
      message: 'Dados inválidos para operação no banco de dados.',
    });
    return;
  }

  // JWT errors
  if (error.code === 'FST_JWT_NO_AUTHORIZATION_IN_HEADER') {
    reply.status(401).send({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Token de autenticação não fornecido.',
    });
    return;
  }

  if (error.code === 'FST_JWT_AUTHORIZATION_TOKEN_EXPIRED') {
    reply.status(401).send({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Token expirado. Faça login novamente.',
    });
    return;
  }

  // Rate limit errors
  if (error.statusCode === 429) {
    reply.status(429).send({
      statusCode: 429,
      error: 'Too Many Requests',
      message: 'Muitas requisições. Tente novamente mais tarde.',
    });
    return;
  }

  // Default error response
  const statusCode = error.statusCode || 500;
  reply.status(statusCode).send({
    statusCode,
    error: error.name || 'Internal Server Error',
    message:
      process.env.NODE_ENV === 'production'
        ? 'Ocorreu um erro interno. Tente novamente mais tarde.'
        : error.message,
  });
}
