import { levelFromXp, type Profile, type ProfileStub, type UpdateProfileInput } from '@phoenix/shared';
import { eq, type SQL } from 'drizzle-orm';
import { eqLower } from '../../db/helpers';
import { db, type Tx } from '../../db/client';
import { profiles, users } from '../../db/schema';
import type { SessionUser } from '../../http/context';
import { AppError } from '../../http/errors';
import { canViewProfile, isStaff } from './policy';

type Row = {
  userId: string;
  username: string;
  createdAt: Date;
  status: string;
  p: typeof profiles.$inferSelect;
};

function toProfile(r: Row, viewer: SessionUser | null): Profile {
  return {
    userId: r.userId,
    username: r.username,
    displayName: r.p.displayName,
    bio: r.p.bio,
    avatarUrl: r.p.avatarUrl,
    bannerUrl: r.p.bannerUrl,
    region: r.p.region as Profile['region'],
    languages: r.p.languages as Profile['languages'],
    platforms: r.p.platforms as Profile['platforms'],
    playStyle: r.p.playStyle,
    visibility: r.p.visibility,
    xp: r.p.xp,
    level: levelFromXp(r.p.xp),
    reputation: r.p.reputation,
    joinedAt: r.createdAt.toISOString(),
    isSelf: viewer?.id === r.userId,
  };
}

async function loadRow(where: SQL, tx: Tx | typeof db = db): Promise<Row | undefined> {
  const rows = await tx
    .select({ userId: users.id, username: users.username, createdAt: users.createdAt, status: users.status, p: profiles })
    .from(users)
    .innerJoin(profiles, eq(profiles.userId, users.id))
    .where(where)
    .limit(1);
  return rows[0];
}

export async function createProfile(tx: Tx, userId: string, username: string) {
  await tx.insert(profiles).values({ userId, displayName: username });
}

export async function getOwnProfile(user: SessionUser): Promise<Profile> {
  const row = await loadRow(eq(users.id, user.id));
  if (!row) throw new AppError('NOT_FOUND', 'Profile not found');
  return toProfile(row, user);
}

export async function getProfileByUsername(username: string, viewer: SessionUser | null): Promise<Profile | ProfileStub> {
  const row = await loadRow(eqLower(users.username, username));
  // Suspended/banned/deleted accounts are indistinguishable from missing ones, except for staff (moderation).
  if (!row || (row.status !== 'active' && !isStaff(viewer))) throw new AppError('NOT_FOUND', 'Player not found');
  if (!canViewProfile(viewer, { userId: row.userId, visibility: row.p.visibility })) {
    // Private: handle only. Members-only (anonymous viewer): name + avatar so the link isn't a dead end.
    if (row.p.visibility === 'private') return { username: row.username, restricted: true };
    return { username: row.username, displayName: row.p.displayName, avatarUrl: row.p.avatarUrl, restricted: true };
  }
  return toProfile(row, viewer);
}

const uniq = <T>(a: T[]) => [...new Set(a)];

export async function updateOwnProfile(user: SessionUser, input: UpdateProfileInput): Promise<Profile> {
  const patch: Partial<typeof profiles.$inferInsert> = { updatedAt: new Date() };
  if (input.displayName !== undefined) patch.displayName = input.displayName;
  if (input.bio !== undefined) patch.bio = input.bio;
  if (input.region !== undefined) patch.region = input.region;
  if (input.languages !== undefined) patch.languages = uniq(input.languages);
  if (input.platforms !== undefined) patch.platforms = uniq(input.platforms);
  if (input.playStyle !== undefined) patch.playStyle = input.playStyle;
  if (input.visibility !== undefined) patch.visibility = input.visibility;
  // xp / reputation are intentionally not writable here (progression service only).
  await db.update(profiles).set(patch).where(eq(profiles.userId, user.id));
  return getOwnProfile(user);
}
