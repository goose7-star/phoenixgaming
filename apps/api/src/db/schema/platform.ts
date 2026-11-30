import { pgTable, text } from 'drizzle-orm/pg-core';

/** Reference data seeded from packages/shared constants. Not game catalogue data. */
export const platforms = pgTable('platforms', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
});

export const genres = pgTable('genres', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
});
