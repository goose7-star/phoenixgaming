import { buildApp } from './app';
import { config } from './config';
import { logger } from './lib/logger';

const app = buildApp();
const server = Bun.serve({ port: config.PORT, fetch: app.fetch });
logger.info('api listening', { port: server.port, env: config.NODE_ENV });
