import type { FastifyInstance } from 'fastify';
import type { HealthCheckResponse } from '@guardian/shared';

const startTime = Date.now();
const VERSION = process.env['npm_package_version'] || '0.1.0';

export async function healthRoutes(app: FastifyInstance) {
  app.get('/health', async (_request, _reply) => {
    const response: HealthCheckResponse = {
      status: 'ok',
      service: 'api-gateway',
      timestamp: new Date().toISOString(),
      uptime: Math.floor((Date.now() - startTime) / 1000),
      version: VERSION,
    };

    return response;
  });
}
