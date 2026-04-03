import { createLogger } from '@guardian/shared';
import { buildServer } from './server.js';

const PORT = Number(process.env['USER_SERVICE_PORT']) || 3001;
const HOST = process.env['HOST'] || '0.0.0.0';
const logger = createLogger('user-service');

async function main() {
  const server = await buildServer();

  try {
    await server.listen({ port: PORT, host: HOST });
    logger.info(`User Service running on http://${HOST}:${PORT}`);
  } catch (err) {
    logger.error(err, 'Failed to start User Service');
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
