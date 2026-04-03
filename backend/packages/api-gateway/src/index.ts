import { createLogger } from '@guardian/shared';
import { buildServer } from './server.js';

const PORT = Number(process.env['API_GATEWAY_PORT']) || 3000;
const HOST = process.env['HOST'] || '0.0.0.0';
const logger = createLogger('api-gateway');

async function main() {
  const server = await buildServer();

  try {
    await server.listen({ port: PORT, host: HOST });
    logger.info(`API Gateway running on http://${HOST}:${PORT}`);
  } catch (err) {
    logger.error(err, 'Failed to start API Gateway');
    process.exit(1);
  }

  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}, shutting down gracefully...`);
    await server.close();
    process.exit(0);
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

main();
