import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import jwt from '@fastify/jwt';
import cookie from '@fastify/cookie';
import rateLimit from '@fastify/rate-limit';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { disconnectRedis, getRedisClient } from './config/redis.js';
import { authConfig } from './config/auth.js';
import { logger } from './shared/utils/logger.js';
import { errorHandler } from './shared/middlewares/error-handler.middleware.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { userRoutes } from './modules/user/user.routes.js';
import { workspaceRoutes } from './modules/workspace/workspace.routes.js';
import { accountRoutes } from './modules/account/account.routes.js';
import { incomeRoutes } from './modules/income/income.routes.js';
import { creditCardRoutes } from './modules/credit-card/credit-card.routes.js';
import { invoiceRoutes } from './modules/invoice/invoice.routes.js';
import { benefitCardRoutes } from './modules/benefit-card/benefit-card.routes.js';
import { installmentPlanRoutes } from './modules/installment-plan/installment-plan.routes.js';
import { categoryRoutes } from './modules/category/category.routes.js';
import { locationRoutes } from './modules/location/location.routes.js';
import { transactionRoutes } from './modules/transaction/transaction.routes.js';
import { recurringRoutes } from './modules/recurring/recurring.routes.js';
import { initCronJobs } from './jobs/index.js';

const fastify = Fastify({
  logger: false,
});

async function buildApp() {
  // Register plugins
  await fastify.register(cors, {
    origin: authConfig.frontendUrl,
    credentials: true,
  });

  await fastify.register(helmet);

  await fastify.register(cookie);

  await fastify.register(jwt, {
    secret: authConfig.jwt.secret,
  });

  await fastify.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
    keyGenerator: (request) => {
      return request.ip;
    },
  });

  // Set error handler
  fastify.setErrorHandler(errorHandler);

  // Health check
  fastify.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // Register routes
  await fastify.register(authRoutes, { prefix: '/auth' });
  await fastify.register(userRoutes, { prefix: '/users' });
  await fastify.register(workspaceRoutes, { prefix: '/workspaces' });
  await fastify.register(accountRoutes, { prefix: '/accounts' });
  await fastify.register(incomeRoutes, { prefix: '/incomes' });
  await fastify.register(creditCardRoutes, { prefix: '/credit-cards' });
  await fastify.register(invoiceRoutes, { prefix: '/invoices' });
  await fastify.register(benefitCardRoutes, { prefix: '/benefit-cards' });
  await fastify.register(installmentPlanRoutes, { prefix: '/installment-plans' });
  await fastify.register(categoryRoutes);
  await fastify.register(locationRoutes);
  await fastify.register(transactionRoutes);
  await fastify.register(recurringRoutes);

  return fastify;
}

async function start() {
  try {
    // Connect to database
    await connectDatabase();
    logger.info('Database connected');

    // Initialize Redis (lazy connection)
    getRedisClient();

    // Build app
    await buildApp();

    // Initialize cron jobs
    initCronJobs();
    logger.info('Cron jobs initialized');

    // Start server
    const port = parseInt(process.env.PORT || '3000', 10);
    await fastify.listen({ port, host: '0.0.0.0' });
    logger.info(`Server running on port ${port}`);
  } catch (error) {
    logger.error('Error starting server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
async function shutdown() {
  logger.info('Shutting down...');
  await fastify.close();
  await disconnectDatabase();
  await disconnectRedis();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

start();
