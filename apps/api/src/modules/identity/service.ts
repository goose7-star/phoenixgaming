import { TERMS_VERSION, type LoginInput, type Me, type RegisterInput } from '@phoenix/shared';
import { eq } from 'drizzle-orm';
import { eqLower } from '../../db/helpers';
import { db } from '../../db/client';
import { users } from '../../db/schema';
import type { SessionUser } from '../../http/context';
import { AppError, fieldError } from '../../http/errors';
import { getDummyHash, hashPassword, verifyPassword } from '../../lib/crypto';
import { createProfile } from '../profiles/service';
import { COMMON_PASSWORDS } from './common-passwords';

export function toMe(u: SessionUser): Me {
  return {
    id: u.id,
    username: u.username,
    email: u.email,
    emailVerified: u.emailVerified,
    role: u.role,
    locale: u.locale,
    createdAt: u.createdAt.toISOString(),
  };
}

type UserRow = typeof users.$inferSelect;
const toSessionUser = (u: UserRow): SessionUser => ({
  id: u.id,
  username: u.username,
  email: u.email,
  emailVerified: u.emailVerifiedAt !== null,
  role: u.role,
  locale: u.locale,
  createdAt: u.createdAt,
});

export async function register(input: RegisterInput): Promise<SessionUser> {
  const lowered = input.password.toLowerCase();
  if (COMMON_PASSWORDS.has(lowered) || lowered.includes(input.username.toLowerCase()))
    throw fieldError('VALIDATION_FAILED', 'Password too weak', 'password', 'password.common');

  const passwordHash = await hashPassword(input.password);
  try {
    return await db.transaction(async (tx) => {
      const [u] = await tx.insert(users).values({ email: input.email, username: input.username, passwordHash, termsAcceptedAt: new Date(), termsVersion: TERMS_VERSION }).returning();
      await createProfile(tx, u!.id, u!.username);
      return toSessionUser(u!);
    });
  } catch (err) {
    const constraint = uniqueViolation(err);
    if (constraint === 'users_username_lower_uq')
      throw fieldError('CONFLICT', 'Username taken', 'username', 'username.taken');
    if (constraint === 'users_email_lower_uq')
      // Deliberately generic: don't confirm the email is registered.
      throw new AppError('CONFLICT', 'Registration failed', { formErrors: ['registration.failed'] });
    throw err;
  }
}

export async function login(input: LoginInput): Promise<SessionUser> {
  const [u] = await db.select().from(users).where(eqLower(users.email, input.email)).limit(1);
  if (!u) {
    await verifyPassword(input.password, await getDummyHash()); // equalise timing
    throw new AppError('UNAUTHENTICATED', 'Email or password is incorrect');
  }
  if (!(await verifyPassword(input.password, u.passwordHash)))
    throw new AppError('UNAUTHENTICATED', 'Email or password is incorrect');
  if (u.status !== 'active') throw new AppError('ACCOUNT_RESTRICTED', 'Account restricted');
  await db.update(users).set({ lastLoginAt: new Date(), updatedAt: new Date() }).where(eq(users.id, u.id));
  return toSessionUser(u);
}

function uniqueViolation(err: unknown): string | undefined {
  let e: unknown = err;
  for (let i = 0; i < 3 && e && typeof e === 'object'; i++) {
    const o = e as { code?: string; constraint_name?: string; cause?: unknown };
    if (o.code === '23505') return o.constraint_name;
    e = o.cause;
  }
  return undefined;
}
