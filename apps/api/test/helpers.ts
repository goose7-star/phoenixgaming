import { sql } from 'drizzle-orm';
import { buildApp } from '../src/app';
import { config } from '../src/config';
import { db } from '../src/db/client';
import { resetRateLimits } from '../src/http/middleware';
import { accountLoginLimiter } from '../src/modules/identity/routes';

if (!config.isTest || !config.databaseUrl.includes('phoenix_test')) throw new Error('Tests must run against phoenix_test');

export const app = buildApp();
export const ORIGIN = config.APP_ORIGIN;

export async function resetDb() {
  await db.execute(sql`truncate table sessions, profiles, users restart identity cascade`);
  resetRateLimits();
  accountLoginLimiter.reset();
}

/** Minimal cookie-jar client around app.request. */
export class Client {
  cookie = '';
  async req(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
    const h: Record<string, string> = { origin: ORIGIN, ...headers };
    if (body !== undefined) h['content-type'] = 'application/json';
    if (this.cookie) h.cookie = this.cookie;
    const res = await app.request(`/api/v1${path}`, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
    const set = res.headers.get('set-cookie');
    if (set) {
      const pair = set.split(';')[0]!;
      this.cookie = pair.endsWith('=') ? '' : pair;
    }
    const text = await res.text();
    return { status: res.status, headers: res.headers, json: text ? JSON.parse(text) : null, setCookie: set };
  }
}

let n = 0;
export function newUser(prefix = 'player') {
  n++;
  return { email: `${prefix}${n}@example.test`, username: `${prefix}_${n}`, password: 'ember-rise-42!', acceptTerms: true as const };
}

export async function registered(prefix?: string) {
  const c = new Client();
  const u = newUser(prefix);
  const r = await c.req('POST', '/auth/register', u);
  if (r.status !== 201) throw new Error(`register failed ${r.status} ${JSON.stringify(r.json)}`);
  return { c, u, me: r.json.me };
}
