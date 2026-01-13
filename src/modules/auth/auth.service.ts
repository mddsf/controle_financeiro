import { FastifyInstance } from 'fastify';
import { prisma } from '../../config/database.js';
import { authConfig } from '../../config/auth.js';

export interface TokenPayload {
  userId: string;
  email: string;
}

export class AuthService {
  constructor(private fastify: FastifyInstance) {}

  generateToken(payload: TokenPayload): string {
    return this.fastify.jwt.sign(payload, {
      expiresIn: authConfig.jwt.expiresIn,
    });
  }

  async getUserById(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        googleId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async getUserByGoogleId(googleId: string) {
    return prisma.user.findUnique({
      where: { googleId },
    });
  }

  async createUser(data: {
    email: string;
    name: string;
    googleId: string;
    avatarUrl?: string;
  }) {
    return prisma.user.create({
      data,
    });
  }
}
