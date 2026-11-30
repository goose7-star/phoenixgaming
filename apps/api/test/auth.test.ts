import { beforeEach, describe, expect, test } from 'bun:test';
import { sql } from 'drizzle-orm';
import { db } from '../src/db/client';
import { Client, newUser, registered, resetDb } from './helpers';

beforeEach(resetDb);

describe('health', () => {
  test('reports db ok', async () => {
    const r = await new Client().req('GET', '/health');
    expect(r.status).toBe(200);
    expect(r.json.db).toBe('ok');
    expect(r.headers.get('x-request-id')).toBeTruthy();
    expect(r.headers.get('x-content-type-options')).toBe('nosniff');
  });
});

describe('register', () => {
  test('creates user + profile, sets HttpOnly session cookie, never returns password hash', async () => {
    const c = new Client();
    const u = newUser();
    const r = await c.req('POST', '/auth/register', u);
    expect(r.status).toBe(201);
    expect(r.json.me.username).toBe(u.username);
    expect(r.json.profile.displayName).toBe(u.username);
    expect(r.json.profile.level).toBe(1);
    expect(JSON.stringify(r.json)).not.toContain('argon2');
    expect(r.setCookie).toContain('HttpOnly');
    expect(r.setCookie).toContain('SameSite=Lax');
    const me = await c.req('GET', '/auth/me');
    expect(me.status).toBe(200);
    expect(me.json.me.email).toBe(u.email);
  });

  test('stores argon2id hash and only a hash of the session token', async () => {
    const { c } = await registered();
    const token = c.cookie.split('=')[1]!;
    const rows = await db.execute(sql`select u.password_hash, s.token_hash from users u join sessions s on s.user_id = u.id`);
    const row = rows[0] as { password_hash: string; token_hash: string };
    expect(row.password_hash.startsWith('$argon2id$')).toBe(true);
    expect(row.token_hash).not.toBe(token);
    expect(row.token_hash).toHaveLength(64);
  });

  test('rejects invalid input with field error keys', async () => {
    const r = await new Client().req('POST', '/auth/register', { email: 'nope', username: 'a', password: 'short', acceptTerms: false });
    expect(r.status).toBe(400);
    expect(r.json.error.code).toBe('VALIDATION_FAILED');
    const fe = r.json.error.details.fieldErrors;
    expect(fe.email).toContain('email.invalid');
    expect(fe.username).toContain('username.invalid');
    expect(fe.password).toContain('password.tooShort');
    expect(fe.acceptTerms).toContain('terms.required');
  });

  test('rejects common passwords and passwords containing the username', async () => {
    const r1 = await new Client().req('POST', '/auth/register', { ...newUser(), password: 'password123' });
    expect(r1.json.error.details.fieldErrors.password).toEqual(['password.common']);
    const u = newUser();
    const r2 = await new Client().req('POST', '/auth/register', { ...u, password: `${u.username}xxxxxx` });
    expect(r2.json.error.details.fieldErrors.password).toEqual(['password.common']);
  });

  test('username is unique case-insensitively', async () => {
    const { u } = await registered();
    const r = await new Client().req('POST', '/auth/register', { ...newUser(), username: u.username.toUpperCase() });
    expect(r.status).toBe(409);
    expect(r.json.error.details.fieldErrors.username).toEqual(['username.taken']);
  });

  test('duplicate email gives a generic conflict without field attribution', async () => {
    const { u } = await registered();
    const r = await new Client().req('POST', '/auth/register', { ...newUser(), email: u.email.toUpperCase() });
    expect(r.status).toBe(409);
    expect(r.json.error.details.fieldErrors).toBeUndefined();
    expect(r.json.error.details.formErrors).toEqual(['registration.failed']);
  });

  test('is rate limited per IP', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) statuses.push((await new Client().req('POST', '/auth/register', newUser('rl'))).status);
    expect(statuses.slice(0, 5).every((s) => s === 201)).toBe(true);
    expect(statuses[5]).toBe(429);
  });
});

describe('login / logout', () => {
  test('login with correct credentials (email case-insensitive) rotates the session', async () => {
    const { c, u } = await registered();
    const before = c.cookie;
    const r = await c.req('POST', '/auth/login', { email: u.email.toUpperCase(), password: u.password });
    expect(r.status).toBe(200);
    expect(c.cookie).not.toBe(before);
    const stale = new Client();
    stale.cookie = before;
    expect((await stale.req('GET', '/auth/me')).status).toBe(401);
  });

  test('wrong password and unknown email produce the same generic error', async () => {
    const { u } = await registered();
    const a = await new Client().req('POST', '/auth/login', { email: u.email, password: 'wrong-password-1' });
    const b = await new Client().req('POST', '/auth/login', { email: 'ghost@example.test', password: 'wrong-password-1' });
    expect(a.status).toBe(401);
    expect(b.status).toBe(401);
    expect(a.json.error.message).toBe(b.json.error.message);
  });

  test('suspended accounts cannot log in and existing sessions stop working', async () => {
    const { c, u } = await registered();
    await db.execute(sql`update users set status = 'suspended'`);
    expect((await c.req('GET', '/auth/me')).status).toBe(401);
    const r = await new Client().req('POST', '/auth/login', { email: u.email, password: u.password });
    expect(r.status).toBe(403);
    expect(r.json.error.code).toBe('ACCOUNT_RESTRICTED');
  });

  test('logout deletes the session server-side', async () => {
    const { c } = await registered();
    const cookie = c.cookie;
    expect((await c.req('POST', '/auth/logout')).status).toBe(204);
    const replay = new Client();
    replay.cookie = cookie;
    expect((await replay.req('GET', '/auth/me')).status).toBe(401);
  });

  test('forged / garbage session cookies are unauthenticated', async () => {
    const c = new Client();
    c.cookie = 'phx_session=' + 'A'.repeat(43);
    expect((await c.req('GET', '/auth/me')).status).toBe(401);
  });
});

describe('CSRF origin check', () => {
  test('mutations without a matching Origin are rejected', async () => {
    const c = new Client();
    const r1 = await c.req('POST', '/auth/register', newUser(), { origin: 'https://evil.example' });
    expect(r1.status).toBe(403);
    expect(r1.json.error.code).toBe('BAD_ORIGIN');
  });
  test('GET requests are not origin-checked', async () => {
    expect((await new Client().req('GET', '/health', undefined, { origin: 'https://evil.example' })).status).toBe(200);
  });
});

describe('client IP derivation', () => {
  test('takes the entry added by the trusted proxy, not the spoofable leftmost one', async () => {
    const { clientIpFromXff } = await import('../src/http/middleware');
    expect(clientIpFromXff('6.6.6.6, 203.0.113.9', 1)).toBe('203.0.113.9');
    expect(clientIpFromXff('6.6.6.6, 203.0.113.9, 10.0.0.2', 2)).toBe('203.0.113.9');
    expect(clientIpFromXff(undefined, 1)).toBeUndefined();
  });
});

describe('per-account login throttle', () => {
  test('locks an account after repeated failures regardless of IP', async () => {
    const { u } = await registered();
    const { accountLoginLimiter } = await import('../src/modules/identity/routes');
    for (let i = 0; i < 20; i++) accountLoginLimiter.hit(`acct:${u.email}`);
    const r = await new Client().req('POST', '/auth/login', { email: u.email, password: u.password });
    expect(r.status).toBe(429);
  });
});
