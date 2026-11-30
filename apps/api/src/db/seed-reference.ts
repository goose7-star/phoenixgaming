/** Seeds reference tables from shared constants. Idempotent. Never seeds users, games or content. */
import { GENRES, PLATFORMS } from '@phoenix/shared';
import { sql } from 'drizzle-orm';
import { db, sqlClient } from './client';
import { genres, platforms } from './schema';

export async function seedReference() {
  await db
    .insert(platforms)
    .values(PLATFORMS.map((p) => ({ id: p.id, name: p.name })))
    .onConflictDoUpdate({ target: platforms.id, set: { name: sql`excluded.name` } });
  await db
    .insert(genres)
    .values(GENRES.map((g) => ({ id: g.id, name: g.name })))
    .onConflictDoUpdate({ target: genres.id, set: { name: sql`excluded.name` } });
}

if (import.meta.main) {
  await seedReference();
  console.log('Reference data seeded.');
  await sqlClient.end();
}
