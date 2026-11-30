import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { config } from '../config';
import * as schema from './schema';

export const sqlClient = postgres(config.databaseUrl, {
  max: config.isTest ? 4 : 10,
  onnotice: () => {},
  connection: { statement_timeout: 15_000, idle_in_transaction_session_timeout: 30_000 },
});
export const db = drizzle(sqlClient, { schema });
export type Db = typeof db;
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
