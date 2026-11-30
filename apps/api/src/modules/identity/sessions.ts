import { and, eq, gt, sql } from 'drizzle-orm';
import { config } from '../../config';
import { db } from '../../db/client';
import { sessions, users } from '../../db/schema';
import { randomToken, sha256Hex } from '../../lib/crypto';
import type { SessionUser } from '../../http/context';

const DAY = 86_400_000;
const ttlMs = () => config.SESSION_TTL_DAYS * DAY;
const ABSOLUTE_MAX_MS = 90 * DAY;

export const SESSION_COOKIE = config.isProd ? '__Host-phx_session' : 'phx_session';

export async function createSession(userId: string, meta: { ip: string; userAgent?: string | undefined }) {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + ttlMs());
  const [row] = await db
    .insert(sessions)
    .values({
      userId,
      tokenHash: sha256Hex(token),
      expiresAt,
      absoluteExpiresAt: new Date(Date.now() + ABSOLUTE_MAX_MS),
      ip: isIp(meta.ip) ? meta.ip : null,
      userAgent: meta.userAgent?.slice(0, 300) ?? null,
    })
    .returning({ id: sessions.id });
  return { token, sessionId: row!.id, expiresAt };
}

/** Resolves a raw cookie token to an active user. Slides expiry at most once per day. */
export type ResolvedSession = { sessionId: string; user: SessionUser; renewedExpiresAt: Date | null };

export async function resolveSession(token: string): Promise<ResolvedSession | null> {
  if (token.length < 20 || token.length > 100) return null;
  const rows = await db
    .select({
      sessionId: sessions.id,
      lastSeenAt: sessions.lastSeenAt,
      absoluteExpiresAt: sessions.absoluteExpiresAt,
      id: users.id,
      username: users.username,
      email: users.email,
      emailVerifiedAt: users.emailVerifiedAt,
      role: users.role,
      status: users.status,
      locale: users.locale,
      createdAt: users.createdAt,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, sha256Hex(token)), gt(sessions.expiresAt, sql`now()`), gt(sessions.absoluteExpiresAt, sql`now()`)))
    .limit(1);
  const r = rows[0];
  if (!r || r.status !== 'active') return null;
  let renewedExpiresAt: Date | null = null;
  if (Date.now() - r.lastSeenAt.getTime() > DAY) {
    renewedExpiresAt = new Date(Math.min(Date.now() + ttlMs(), r.absoluteExpiresAt.getTime()));
    await db
      .update(sessions)
      .set({ lastSeenAt: new Date(), expiresAt: renewedExpiresAt })
      .where(eq(sessions.id, r.sessionId));
  }
  return {
    renewedExpiresAt,
    sessionId: r.sessionId,
    user: {
      id: r.id,
      username: r.username,
      email: r.email,
      emailVerified: r.emailVerifiedAt !== null,
      role: r.role,
      locale: r.locale,
      createdAt: r.createdAt,
    },
  };
}

/** Expired sessions hold IP + user agent (personal data) — purge them hourly. */
export async function purgeExpiredSessions() {
  await db.delete(sessions).where(sql`${sessions.expiresAt} < now() or ${sessions.absoluteExpiresAt} < now()`);
}

export function startSessionPurge(intervalMs = 3_600_000) {
  const run = () => purgeExpiredSessions().catch(() => {});
  run();
  return setInterval(run, intervalMs);
}

export function sessionCookieOptions(expires: Date) {
  return { httpOnly: true, secure: config.isProd, sameSite: 'Lax' as const, path: '/', expires };
}

export async function deleteSession(sessionId: string) {
  await db.delete(sessions).where(eq(sessions.id, sessionId));
}

export async function deleteAllSessionsForUser(userId: string) {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}

function isIp(v: string) {
  return /^[0-9a-fA-F:.]+$/.test(v) && v.length <= 45;
}
