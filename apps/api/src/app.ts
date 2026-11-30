import { Hono } from 'hono';
import { sql } from 'drizzle-orm';
import { db } from './db/client';
import { sessionMiddleware } from './http/auth';
import type { AppEnv } from './http/context';
import { AppError } from './http/errors';
import { originCheck, rateLimit, requestContext, securityHeaders } from './http/middleware';
import { logger, safeErrorFields } from './lib/logger';
import { bodyLimit } from 'hono/body-limit';
import { requireJsonBody } from './http/middleware';
import { identityRoutes } from './modules/identity/routes';
import { profileRoutes } from './modules/profiles/routes';

export const VERSION = '0.1.0';
/** JSON API bodies are small; media goes direct-to-storage (Phase 2). */
export const MAX_BODY_BYTES = 32 * 1024;

export function buildApp() {
  const api = new Hono<AppEnv>()
    .get('/health', async (c) => {
      let dbOk = true;
      try {
        await db.execute(sql`select 1`);
      } catch {
        dbOk = false;
      }
      return c.json({ status: dbOk ? 'ok' : 'degraded', db: dbOk ? 'ok' : 'down', version: VERSION }, dbOk ? 200 : 503);
    })
    .route('/', identityRoutes)
    .route('/', profileRoutes);

  const app = new Hono<AppEnv>();
  app.use(
    '*',
    requestContext,
    securityHeaders,
    originCheck,
    bodyLimit({ maxSize: MAX_BODY_BYTES, onError: () => { throw new AppError('PAYLOAD_TOO_LARGE', 'Payload too large'); } }),
    requireJsonBody,
    rateLimit('global', 600, 60_000),
    sessionMiddleware,
  );
  app.route('/api/v1', api);
  app.notFound((c) => c.json({ error: { code: 'NOT_FOUND', message: 'Route not found', requestId: c.get('requestId') } }, 404));
  app.onError((err, c) => {
    const requestId = c.get('requestId');
    if (err instanceof AppError) {
      for (const [k, v] of Object.entries(err.headers ?? {})) c.header(k, v);
      return c.json({ error: { code: err.code, message: err.message, details: err.details, requestId } }, err.status);
    }
    logger.error('unhandled', { requestId, path: c.req.path, ...safeErrorFields(err) });
    return c.json({ error: { code: 'INTERNAL', message: 'Internal error', requestId } }, 500);
  });
  return app;
}
