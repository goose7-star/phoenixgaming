import { Hono } from 'hono';
import { updateProfileInputSchema, USERNAME_RE } from '@phoenix/shared';
import type { AppEnv } from '../../http/context';
import { currentUser, requireAuth } from '../../http/auth';
import { rateLimit } from '../../http/middleware';
import { parseJson } from '../../http/validate';
import { AppError } from '../../http/errors';
import { getProfileByUsername, updateOwnProfile } from './service';

export const profileRoutes = new Hono<AppEnv>()
  .get('/profiles/:username', rateLimit('profile-read', 120, 60_000), async (c) => {
    const username = c.req.param('username');
    if (!USERNAME_RE.test(username)) throw new AppError('NOT_FOUND', 'Player not found');
    return c.json({ profile: await getProfileByUsername(username, c.get('user')) });
  })
  .patch('/me/profile', requireAuth, rateLimit('profile-write', 30, 60_000, 'user'), async (c) => {
    const input = await parseJson(c, updateProfileInputSchema);
    return c.json({ profile: await updateOwnProfile(currentUser(c), input) });
  });
