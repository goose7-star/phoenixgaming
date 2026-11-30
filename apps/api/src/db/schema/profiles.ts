import { sql } from 'drizzle-orm';
import { check, integer, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { users } from './identity';

export const profileVisibility = pgEnum('profile_visibility', ['public', 'members', 'private']);
export const playStyle = pgEnum('play_style', ['casual', 'competitive', 'both']);

/** PHOENIX ID — 1:1 with users. Level is derived from xp (packages/shared/progression.ts), never stored. */
export const profiles = pgTable(
  'profiles',
  {
    userId: uuid('user_id')
      .primaryKey()
      .references(() => users.id, { onDelete: 'cascade' }),
    displayName: text('display_name').notNull(),
    bio: text('bio').notNull().default(''),
    avatarUrl: text('avatar_url'),
    bannerUrl: text('banner_url'),
    region: text('region'),
    languages: text('languages').array().notNull().default(sql`'{}'::text[]`),
    platforms: text('platforms').array().notNull().default(sql`'{}'::text[]`),
    playStyle: playStyle('play_style'),
    visibility: profileVisibility('visibility').notNull().default('public'),
    xp: integer('xp').notNull().default(0),
    reputation: integer('reputation').notNull().default(0),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check('profiles_xp_nonneg', sql`${t.xp} >= 0`),
    check('profiles_display_name_len', sql`char_length(${t.displayName}) between 1 and 40`),
    check('profiles_bio_len', sql`char_length(${t.bio}) <= 500`),
  ],
);
