/** Platform-wide constants shared by api and web. Reference lists only — never game catalogue data. */

export const PLATFORMS = [
  { id: 'pc', name: 'PC' },
  { id: 'playstation', name: 'PlayStation' },
  { id: 'xbox', name: 'Xbox' },
  { id: 'switch', name: 'Nintendo Switch' },
  { id: 'mobile', name: 'Mobile' },
  { id: 'vr', name: 'VR' },
] as const;
export type PlatformId = (typeof PLATFORMS)[number]['id'];
export const PLATFORM_IDS = PLATFORMS.map((p) => p.id) as [PlatformId, ...PlatformId[]];

export const GENRES = [
  { id: 'mmorpg', name: 'MMORPG' },
  { id: 'rpg', name: 'RPG' },
  { id: 'arpg', name: 'Action RPG' },
  { id: 'fps', name: 'FPS' },
  { id: 'moba', name: 'MOBA' },
  { id: 'strategy', name: 'Strategy' },
  { id: 'survival', name: 'Survival' },
  { id: 'battle-royale', name: 'Battle Royale' },
  { id: 'fighting', name: 'Fighting' },
  { id: 'racing', name: 'Racing' },
  { id: 'sports', name: 'Sports' },
  { id: 'simulation', name: 'Simulation' },
  { id: 'indie', name: 'Indie' },
] as const;
export type GenreId = (typeof GENRES)[number]['id'];

/** Broad gaming regions (matchmaking-style), not countries — keeps personal data minimal. */
export const REGIONS = [
  { id: 'na', name: 'North America' },
  { id: 'sa', name: 'South America' },
  { id: 'eu-west', name: 'Europe West' },
  { id: 'eu-east', name: 'Europe East' },
  { id: 'mena', name: 'Middle East & North Africa' },
  { id: 'africa', name: 'Sub-Saharan Africa' },
  { id: 'asia-east', name: 'East Asia' },
  { id: 'asia-se', name: 'Southeast Asia' },
  { id: 'asia-south', name: 'South Asia' },
  { id: 'oceania', name: 'Oceania' },
] as const;
export type RegionId = (typeof REGIONS)[number]['id'];
export const REGION_IDS = REGIONS.map((r) => r.id) as [RegionId, ...RegionId[]];

/** Languages a player can list on their profile (BCP-47 primary subtags). Display names via Intl.DisplayNames. */
export const LANGUAGE_CODES = [
  'en', 'es', 'pt', 'fr', 'de', 'it', 'nl', 'pl', 'ro', 'ru', 'uk', 'tr', 'ar', 'hi',
  'ja', 'ko', 'zh', 'th', 'vi', 'id', 'sv', 'no', 'da', 'fi', 'cs', 'hu', 'el',
] as const;
export type LanguageCode = (typeof LANGUAGE_CODES)[number];

/** Bump when Terms/Privacy change materially; stored with each account's consent (GDPR Art. 7(1)). */
export const TERMS_VERSION = '2026-11-30-draft';
export const MIN_AGE = 16;

export const SUPPORTED_LOCALES = ['en'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const DISCUSSION_CATEGORIES = [
  'general', 'mmorpg', 'rpg-arpg', 'fps', 'moba', 'strategy', 'survival', 'indie',
  'guides', 'reviews', 'hardware', 'lfp',
] as const;

export const USER_ROLES = ['member', 'moderator', 'admin', 'owner'] as const;
export type UserRole = (typeof USER_ROLES)[number];
export const ROLE_RANK: Record<UserRole, number> = { member: 0, moderator: 1, admin: 2, owner: 3 };

export const PROFILE_VISIBILITY = ['public', 'members', 'private'] as const;
export type ProfileVisibility = (typeof PROFILE_VISIBILITY)[number];

export const PLAY_STYLES = ['casual', 'competitive', 'both'] as const;
export type PlayStyle = (typeof PLAY_STYLES)[number];
