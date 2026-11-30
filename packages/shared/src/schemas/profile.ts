import { z } from 'zod';
import { LANGUAGE_CODES, PLATFORM_IDS, PLAY_STYLES, PROFILE_VISIBILITY, REGION_IDS } from '../constants';

export const profileSchema = z.object({
  userId: z.uuid(),
  username: z.string(),
  displayName: z.string(),
  bio: z.string(),
  avatarUrl: z.string().nullable(),
  bannerUrl: z.string().nullable(),
  region: z.enum(REGION_IDS).nullable(),
  languages: z.array(z.enum(LANGUAGE_CODES)),
  platforms: z.array(z.enum(PLATFORM_IDS)),
  playStyle: z.enum(PLAY_STYLES).nullable(),
  visibility: z.enum(PROFILE_VISIBILITY),
  xp: z.number().int(),
  level: z.number().int(),
  reputation: z.number().int(),
  joinedAt: z.string(),
  isSelf: z.boolean(),
});
export type Profile = z.infer<typeof profileSchema>;

/** Restricted view returned when the viewer may not see the full profile. */
export const profileStubSchema = z.object({
  userId: z.uuid(),
  username: z.string(),
  displayName: z.string(),
  avatarUrl: z.string().nullable(),
  visibility: z.enum(PROFILE_VISIBILITY),
  restricted: z.literal(true),
});
export type ProfileStub = z.infer<typeof profileStubSchema>;

export const updateProfileInputSchema = z
  .object({
    displayName: z.string().trim().min(1, { message: 'displayName.required' }).max(40),
    bio: z.string().trim().max(500),
    region: z.enum(REGION_IDS).nullable(),
    languages: z.array(z.enum(LANGUAGE_CODES)).max(8),
    platforms: z.array(z.enum(PLATFORM_IDS)).max(6),
    playStyle: z.enum(PLAY_STYLES).nullable(),
    visibility: z.enum(PROFILE_VISIBILITY),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: 'update.empty' });
export type UpdateProfileInput = z.infer<typeof updateProfileInputSchema>;
