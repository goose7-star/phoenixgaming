import type { MiddlewareHandler } from 'hono';
import { getConnInfo } from 'hono/bun';
import { config } from '../config';
import { logger } from '../lib/logger';
import { RateLimiter } from '../lib/rate-limit';
import type { AppEnv } from './context';
import { AppError } from './errors';

export const requestContext: MiddlewareHandler<AppEnv> = async (c, next) => {
  const requestId = crypto.randomUUID();
  c.set('requestId', requestId);
  c.set('user', null);
  c.set('sessionId', null);
  let ip = 'unknown';
  if (config.TRUST_PROXY) ip = c.req.header('x-forwarded-for')?.split(',')[0]?.trim() || ip;
  else {
    try {
      ip = getConnInfo(c).remote.address ?? ip;
    } catch {
      /* no socket in tests (app.request) */
    }
  }
  c.set('clientIp', ip);
  const start = performance.now();
  await next();
  c.header('X-Request-Id', requestId);
  logger.info('request', {
    requestId,
    method: c.req.method,
    path: c.req.path,
    status: c.res.status,
    ms: Math.round(performance.now() - start),
    userId: c.get('user')?.id,
  });
};

export const securityHeaders: MiddlewareHandler<AppEnv> = async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  c.header('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  c.header('Cache-Control', 'no-store');
  if (config.isProd) c.header('Strict-Transport-Security', 'max-age=63072000; includeSubDomains');
};

const MUTATING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/** CSRF defence: cookie-authenticated mutations must come from the app origin. */
export const originCheck: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (MUTATING.has(c.req.method)) {
    const origin = c.req.header('origin') ?? refererOrigin(c.req.header('referer'));
    if (origin !== config.APP_ORIGIN) throw new AppError('BAD_ORIGIN', 'Cross-origin request blocked');
  }
  await next();
};

function refererOrigin(referer: string | undefined): string | undefined {
  if (!referer) return undefined;
  try {
    return new URL(referer).origin;
  } catch {
    return undefined;
  }
}

/** Builds a limiter middleware. `by` decides the identity: client IP, or user id falling back to IP. */
export function rateLimit(name: string, limit: number, windowMs: number, by: 'ip' | 'user' = 'ip') {
  const limiter = new RateLimiter(limit, windowMs);
  limiters.push(limiter);
  const mw: MiddlewareHandler<AppEnv> = async (c, next) => {
    const who = by === 'user' ? (c.get('user')?.id ?? c.get('clientIp')) : c.get('clientIp');
    const retry = limiter.hit(`${name}:${who}`);
    if (retry !== null)
      throw new AppError('RATE_LIMITED', 'Too many requests', undefined, { 'Retry-After': String(retry) });
    await next();
  };
  return mw;
}

const limiters: RateLimiter[] = [];
/** Test helper: clears all limiter state. */
export const resetRateLimits = () => limiters.forEach((l) => l.reset());
