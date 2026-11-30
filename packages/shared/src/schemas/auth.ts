import { z } from 'zod';
import { USER_ROLES } from '../constants';

export const USERNAME_RE = /^[A-Za-z0-9_]{3,24}$/;

/** Handles that could impersonate staff or the platform, or collide with routes. Compared case-insensitively. */
export const RESERVED_USERNAMES = new Set([
  'admin', 'administrator', 'root', 'system', 'sysadmin', 'mod', 'moderator', 'moderators', 'staff', 'support',
  'help', 'helpdesk', 'official', 'owner', 'security', 'abuse', 'legal', 'privacy', 'phoenix', 'phoenixgaming',
  'phoenix_gaming', 'phoenix_official', 'team_phoenix', 'me', 'you', 'api', 'www', 'app', 'null', 'undefined',
  'deleted', 'anonymous', 'settings', 'signin', 'sign_in', 'join', 'login', 'logout', 'register', 'discover',
  'squads', 'events', 'communities', 'discussions', 'messages', 'atelier', 'marketplace', 'notifications',
]);

export const usernameSchema = z
  .string()
  .trim()
  .regex(USERNAME_RE, { message: 'username.invalid' })
  .refine((u) => !RESERVED_USERNAMES.has(u.toLowerCase()), { message: 'username.reserved' });

export const emailSchema = z.email({ message: 'email.invalid' }).trim().toLowerCase().max(254);

export const passwordSchema = z
  .string()
  .min(10, { message: 'password.tooShort' })
  .max(128, { message: 'password.tooLong' });

export const registerInputSchema = z.strictObject({
  email: emailSchema,
  username: usernameSchema,
  password: passwordSchema,
  /** Explicit confirmation of minimum age + acceptance of terms/privacy policy. */
  acceptTerms: z.literal(true, { message: 'terms.required' }),
});
export type RegisterInput = z.infer<typeof registerInputSchema>;

export const loginInputSchema = z.strictObject({
  email: emailSchema,
  password: z.string().min(1).max(128),
});
export type LoginInput = z.infer<typeof loginInputSchema>;

/** The signed-in account as seen by its owner. Never returned for other users. */
export const meSchema = z.object({
  id: z.uuid(),
  username: z.string(),
  email: z.string(),
  emailVerified: z.boolean(),
  role: z.enum(USER_ROLES),
  locale: z.string(),
  createdAt: z.string(),
});
export type Me = z.infer<typeof meSchema>;
