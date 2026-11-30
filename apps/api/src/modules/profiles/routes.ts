import { Hono } from 'hono';
import { updateProfileInputSchema } from '@phoenix/shared';
import type { AppEnv } from '../../http/context';
import { currentUser, requireAuth } from '../../http/auth';
import { rateLimit } from '../../http/middleware';
import { parseJson } from '../../http/validate';
import { getProfileByUsername, updateOwnProfile } from './service';

export const profileRoutes = new Hono<AppEnv>()
  .get('/profiles/:username', rateLimit('profile-read', 120, 60_000), async (c) => {
    const username = c.req.param('username');
    if (username.length > 24) return c.json({ error: { code: 'NOT_FOUND', message: 'Player not found' } }, 404);
    return c.json({ profile: await getProfileByUsername(username, c.get('user')) });
  })
  .patch('/me/profile', requireAuth, rateLimit('profile-write', 30, 60_000, 'user'), async (c) => {
    const input = await parseJson(c, updateProfileInputSchema);
    return c.json({ profile: await updateOwnProfile(currentUser(c), input) });
  });
