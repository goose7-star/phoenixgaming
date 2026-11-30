import { z } from 'zod';
import { USER_ROLES } from '../constants';

export const USERNAME_RE = /^[A-Za-z0-9_]{3,24}$/;

export const usernameSchema = z
  .string()
  .trim()
  .regex(USERNAME_RE, { message: 'username.invalid' });

export const emailSchema = z.email({ message: 'email.invalid' }).trim().toLowerCase().max(254);

export const passwordSchema = z
  .string()
  .min(10, { message: 'password.tooShort' })
  .max(128, { message: 'password.tooLong' });

export const registerInputSchema = z.object({
  email: emailSchema,
  username: usernameSchema,
  password: passwordSchema,
  /** Explicit confirmation of minimum age + acceptance of terms/privacy policy. */
  acceptTerms: z.literal(true, { message: 'terms.required' }),
});
export type RegisterInput = z.infer<typeof registerInputSchema>;

export const loginInputSchema = z.object({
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
