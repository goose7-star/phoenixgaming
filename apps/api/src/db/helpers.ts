import { sql, type SQL } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';

/** Case-insensitive equality matching the lower() unique indexes. Lowercases the value itself (ADR-015). */
export const eqLower = (col: AnyPgColumn, value: string): SQL => sql`lower(${col}) = ${value.toLowerCase()}`;
