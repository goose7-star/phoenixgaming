import { beforeEach, describe, expect, test } from 'bun:test';
import { sql } from 'drizzle-orm';
import { db } from '../src/db/client';
import { Client, registered, resetDb } from './helpers';

beforeEach(resetDb);

describe('GET /profiles/:username', () => {
  test('public profile visible to anonymous viewers, without email', async () => {
    const { u } = await registered();
    const r = await new Client().req('GET', `/profiles/${u.username.toUpperCase()}`);
    expect(r.status).toBe(200);
    expect(r.json.profile.username).toBe(u.username);
    expect(r.json.profile.isSelf).toBe(false);
    expect(JSON.stringify(r.json)).not.toContain(u.email);
  });

  test('members-only: stub for anonymous, full for signed-in', async () => {
    const owner = await registered('own');
    await owner.c.req('PATCH', '/me/profile', { visibility: 'members', bio: 'secret-ish bio' });
    const anon = await new Client().req('GET', `/profiles/${owner.u.username}`);
    expect(anon.json.profile.restricted).toBe(true);
    expect(JSON.stringify(anon.json)).not.toContain('secret-ish');
    const other = await registered('oth');
    const seen = await other.c.req('GET', `/profiles/${owner.u.username}`);
    expect(seen.json.profile.bio).toBe('secret-ish bio');
  });

  test('private: only owner (and moderators) see full profile', async () => {
    const owner = await registered('own');
    await owner.c.req('PATCH', '/me/profile', { visibility: 'private', bio: 'hidden' });
    const other = await registered('oth');
    expect((await other.c.req('GET', `/profiles/${owner.u.username}`)).json.profile.restricted).toBe(true);
    const self = await owner.c.req('GET', `/profiles/${owner.u.username}`);
    expect(self.json.profile.isSelf).toBe(true);
    expect(self.json.profile.bio).toBe('hidden');
    await db.execute(sql`update users set role = 'moderator' where id = ${other.me.id}`);
    expect((await other.c.req('GET', `/profiles/${owner.u.username}`)).json.profile.bio).toBe('hidden');
  });

  test('unknown and banned users are 404', async () => {
    expect((await new Client().req('GET', '/profiles/nobody_here')).status).toBe(404);
    const { u, me } = await registered();
    await db.execute(sql`update users set status = 'banned' where id = ${me.id}`);
    expect((await new Client().req('GET', `/profiles/${u.username}`)).status).toBe(404);
  });
});

describe('PATCH /me/profile', () => {
  test('requires auth', async () => {
    const r = await new Client().req('PATCH', '/me/profile', { bio: 'x' });
    expect(r.status).toBe(401);
  });

  test('updates fields, dedupes arrays, persists', async () => {
    const { c, u } = await registered();
    const r = await c.req('PATCH', '/me/profile', {
      displayName: '  Ash Ember ',
      bio: 'Support main.',
      region: 'eu-west',
      languages: ['en', 'ro', 'en'],
      platforms: ['pc', 'playstation', 'pc'],
      playStyle: 'competitive',
    });
    expect(r.status).toBe(200);
    expect(r.json.profile.displayName).toBe('Ash Ember');
    expect(r.json.profile.languages).toEqual(['en', 'ro']);
    expect(r.json.profile.platforms).toEqual(['pc', 'playstation']);
    const again = await new Client().req('GET', `/profiles/${u.username}`);
    expect(again.json.profile.region).toBe('eu-west');
  });

  test('cannot write xp, reputation or unknown fields', async () => {
    const { c } = await registered();
    const r = await c.req('PATCH', '/me/profile', { bio: 'hi', xp: 999999, reputation: 5000, role: 'admin' });
    expect(r.status).toBe(200);
    expect(r.json.profile.xp).toBe(0);
    expect(r.json.profile.reputation).toBe(0);
    expect((await c.req('GET', '/auth/me')).json.me.role).toBe('member');
  });

  test('validates values', async () => {
    const { c } = await registered();
    const r = await c.req('PATCH', '/me/profile', { region: 'mars', platforms: ['gameboy'], bio: 'x'.repeat(501), displayName: ' ' });
    expect(r.status).toBe(400);
    const fe = r.json.error.details.fieldErrors;
    expect(Object.keys(fe).sort()).toEqual(['bio', 'displayName', 'platforms', 'region']);
    const empty = await c.req('PATCH', '/me/profile', {});
    expect(empty.status).toBe(400);
  });
});
