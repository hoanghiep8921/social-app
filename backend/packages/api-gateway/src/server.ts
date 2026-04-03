import Fastify from 'fastify';
import { createLogger } from '@guardian/shared';
import { registerCors } from './plugins/cors.js';
import { registerErrorHandler } from './plugins/errorHandler.js';
import { healthRoutes } from './routes/health.js';

export async function buildServer() {
  const logger = createLogger('api-gateway');

  const app = Fastify({
    logger: false, // We use our own pino logger
    requestIdHeader: 'x-request-id',
    genReqId: () => crypto.randomUUID(),
  });

  // Add request ID to response headers
  app.addHook('onRequest', async (request, reply) => {
    reply.header('x-request-id', request.id);
    logger.info({ reqId: request.id, method: request.method, url: request.url }, 'Incoming request');
  });

  app.addHook('onResponse', async (request, reply) => {
    logger.info(
      {
        reqId: request.id,
        method: request.method,
        url: request.url,
        statusCode: reply.statusCode,
        responseTime: reply.elapsedTime,
      },
      'Request completed',
    );
  });

  // Plugins
  await registerCors(app);
  registerErrorHandler(app);

  // Routes
  app.register(healthRoutes);

  return app;
}
