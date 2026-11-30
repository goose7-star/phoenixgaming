import { beforeEach, describe, expect, test } from 'bun:test';
import { sql } from 'drizzle-orm';
import { db } from '../src/db/client';
import { app, Client, newUser, ORIGIN, registered, resetDb } from './helpers';
import { ipKey } from '../src/http/middleware';
import { safeErrorFields } from '../src/lib/logger';
import { users } from '../src/db/schema';

beforeEach(resetDb);

describe('request hardening', () => {
  test('oversized bodies are rejected with 413 before parsing', async () => {
    const big = JSON.stringify({ email: 'a@b.co', password: 'x'.repeat(64 * 1024) });
    const res = await app.request('/api/v1/auth/login', {
      method: 'POST',
      headers: { origin: ORIGIN, 'content-type': 'application/json', 'content-length': String(big.length) },
      body: big,
    });
    expect(res.status).toBe(413);
    expect(((await res.json()) as { error: { code: string } }).error.code).toBe('PAYLOAD_TOO_LARGE');
  });

  test('non-JSON bodies are rejected with 415', async () => {
    const body = JSON.stringify(newUser());
    const res = await app.request('/api/v1/auth/register', {
      method: 'POST',
      headers: { origin: ORIGIN, 'content-type': 'text/plain', 'content-length': String(body.length) },
      body,
    });
    expect(res.status).toBe(415);
  });

  test('reserved usernames cannot be registered', async () => {
    const r = await new Client().req('POST', '/auth/register', { ...newUser(), username: 'Moderator' });
    expect(r.status).toBe(400);
    expect(r.json.error.details.fieldErrors.username).toContain('username.reserved');
  });

  test('registration stores consent evidence', async () => {
    const { me } = await registered();
    const [row] = await db.execute(sql`select terms_accepted_at, terms_version from users where id = ${me.id}`);
    expect(row!.terms_accepted_at).toBeTruthy();
    expect(row!.terms_version).toBeTruthy();
  });
});

describe('error logging redaction', () => {
  test('failed queries do not leak parameters (emails, hashes) into logs', async () => {
    let caught: unknown;
    try {
      await db.insert(users).values({
        email: 'leak@example.test',
        username: 'x', // violates username CHECK
        passwordHash: '$argon2id$FAKEHASH',
        termsAcceptedAt: new Date(),
        termsVersion: 't',
      });
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeTruthy();
    const logged = JSON.stringify(safeErrorFields(caught));
    expect(logged).not.toContain('leak@example.test');
    expect(logged).not.toContain('argon2');
    expect(logged).toContain('23514');
  });
});

describe('sessions', () => {
  test('sliding renewal re-issues the cookie', async () => {
    const { c } = await registered();
    await db.execute(sql`update sessions set last_seen_at = now() - interval '2 days'`);
    const r = await c.req('GET', '/auth/me');
    expect(r.status).toBe(200);
    expect(r.setCookie).toContain('Expires=');
  });

  test('absolute expiry ends a session even if active', async () => {
    const { c } = await registered();
    await db.execute(sql`update sessions set absolute_expires_at = now() - interval '1 second'`);
    expect((await c.req('GET', '/auth/me')).status).toBe(401);
  });
});

describe('ipKey', () => {
  test('groups IPv6 by /64 and leaves IPv4 alone', () => {
    expect(ipKey('203.0.113.9')).toBe('203.0.113.9');
    expect(ipKey('2001:db8:aa:bb:1::2')).toBe(ipKey('2001:db8:aa:bb:ffff::9'));
    expect(ipKey('2001:db8::1')).toBe('2001:db8:0:0::/64');
  });
});

