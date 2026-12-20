import { createApp } from './app.js';
import { env, validateProductionEnv } from './config/env.js';
import { logger } from './config/logger.js';

const warnings = validateProductionEnv();
for (const warning of warnings) {
  logger.warn('Configuration warning', { warning });
}

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info('Nimonton Studio API listening', {
    port: env.PORT,
    env: env.NODE_ENV,
    allowedOrigins: env.allowedOrigins,
    storageProvider: env.STORAGE_PROVIDER,
  });
});

function shutdown(signal: string) {
  logger.info('Shutdown signal received', { signal });
  server.close(() => {
    logger.info('HTTP server closed cleanly');
    process.exit(0);
  });
  setTimeout(() => {
    process.exit(1);
  }, 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
