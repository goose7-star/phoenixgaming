import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { db, sqlClient } from './client';
import { config } from '../config';

await migrate(db, { migrationsFolder: new URL('./migrations', import.meta.url).pathname });
console.log(`Migrations applied (${config.NODE_ENV}).`);
await sqlClient.end();
