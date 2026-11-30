import { buildApp } from './app';
import { config } from './config';
import { logger } from './lib/logger';
import { getDummyHash } from './lib/crypto';
import { startSessionPurge } from './modules/identity/sessions';

const app = buildApp();
const server = Bun.serve({ port: config.PORT, fetch: app.fetch, maxRequestBodySize: 64 * 1024 });
void getDummyHash(); // warm so the first unknown-email login is not a timing outlier
startSessionPurge();
logger.info('api listening', { port: server.port, env: config.NODE_ENV });
