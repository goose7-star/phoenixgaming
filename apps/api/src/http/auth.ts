import type { MiddlewareHandler } from 'hono';
import { getCookie } from 'hono/cookie';
import { ROLE_RANK, type UserRole } from '@phoenix/shared';
import { resolveSession, SESSION_COOKIE } from '../modules/identity/sessions';
import type { AppEnv, SessionUser } from './context';
import { AppError } from './errors';

/** Attaches c.var.user when a valid session cookie is present. Never rejects. */
export const sessionMiddleware: MiddlewareHandler<AppEnv> = async (c, next) => {
  const token = getCookie(c, SESSION_COOKIE);
  if (token) {
    const s = await resolveSession(token);
    if (s) {
      c.set('user', s.user);
      c.set('sessionId', s.sessionId);
    }
  }
  await next();
};

export const requireAuth: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (!c.get('user')) throw new AppError('UNAUTHENTICATED', 'Sign in required');
  await next();
};

export function requireRole(min: UserRole): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const user = c.get('user');
    if (!user) throw new AppError('UNAUTHENTICATED', 'Sign in required');
    if (ROLE_RANK[user.role] < ROLE_RANK[min]) throw new AppError('FORBIDDEN', 'Insufficient role');
    await next();
  };
}

/** Narrowing helper for handlers behind requireAuth. */
export function currentUser(c: { get: (k: 'user') => SessionUser | null }): SessionUser {
  const u = c.get('user');
  if (!u) throw new AppError('UNAUTHENTICATED', 'Sign in required');
  return u;
}
