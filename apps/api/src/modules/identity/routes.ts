import { Hono, type Context } from 'hono';
import { deleteCookie, setCookie } from 'hono/cookie';
import { loginInputSchema, registerInputSchema } from '@phoenix/shared';
import { config } from '../../config';
import type { AppEnv, SessionUser } from '../../http/context';
import { currentUser, requireAuth } from '../../http/auth';
import { rateLimit } from '../../http/middleware';
import { parseJson } from '../../http/validate';
import { getOwnProfile } from '../profiles/service';
import { login, register, toMe } from './service';
import { createSession, deleteSession, SESSION_COOKIE } from './sessions';

async function startSession(c: Context<AppEnv>, user: SessionUser) {
  // Always a fresh session on authentication (prevents fixation); drop any previous one from this browser.
  const previous = c.get('sessionId');
  if (previous) await deleteSession(previous);
  const s = await createSession(user.id, { ip: c.get('clientIp'), userAgent: c.req.header('user-agent') });
  setCookie(c, SESSION_COOKIE, s.token, {
    httpOnly: true,
    secure: config.isProd,
    sameSite: 'Lax',
    path: '/',
    expires: s.expiresAt,
  });
  return { me: toMe(user), profile: await getOwnProfile(user) };
}

export const identityRoutes = new Hono<AppEnv>()
  .post('/auth/register', rateLimit('register', 5, 3_600_000), async (c) => {
    const input = await parseJson(c, registerInputSchema);
    const user = await register(input);
    return c.json(await startSession(c, user), 201);
  })
  .post('/auth/login', rateLimit('login', 10, 60_000), async (c) => {
    const input = await parseJson(c, loginInputSchema);
    const user = await login(input);
    return c.json(await startSession(c, user));
  })
  .post('/auth/logout', async (c) => {
    const sid = c.get('sessionId');
    if (sid) await deleteSession(sid);
    deleteCookie(c, SESSION_COOKIE, { path: '/', secure: config.isProd });
    return c.body(null, 204);
  })
  .get('/auth/me', requireAuth, async (c) => {
    const user = currentUser(c);
    return c.json({ me: toMe(user), profile: await getOwnProfile(user) });
  });
