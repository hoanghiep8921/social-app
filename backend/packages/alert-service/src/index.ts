import { createLogger } from '@guardian/shared';
import { buildServer } from './server.js';

const PORT = Number(process.env['ALERT_SERVICE_PORT']) || 3004;
const HOST = process.env['HOST'] || '0.0.0.0';
const logger = createLogger('alert-service');

async function main() {
  const server = await buildServer();

  try {
    await server.listen({ port: PORT, host: HOST });
    logger.info(`Alert Service running on http://${HOST}:${PORT}`);
  } catch (err) {
    logger.error(err, 'Failed to start Alert Service');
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
