import type { FastifyInstance } from 'fastify';
import type { HealthCheckResponse } from '@guardian/shared';

const startTime = Date.now();
const VERSION = process.env['npm_package_version'] || '0.1.0';

export async function healthRoutes(app: FastifyInstance) {
  app.get('/health', async () => {
    const response: HealthCheckResponse = {
      status: 'ok',
      service: 'community-service',
      timestamp: new Date().toISOString(),
      uptime: Math.floor((Date.now() - startTime) / 1000),
      version: VERSION,
    };
    return response;
  });
}
