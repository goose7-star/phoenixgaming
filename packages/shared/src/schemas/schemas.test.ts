import { describe, expect, test } from 'bun:test';
import { registerInputSchema, updateProfileInputSchema } from '../index';

describe('input hygiene', () => {
  test('display names lose control/bidi/zero-width chars and collapse whitespace', () => {
    const r = updateProfileInputSchema.parse({ displayName: '‮Admin\n​  Support ' });
    expect(r.displayName).toBe('Admin Support');
  });
  test('invisible-only display names are rejected', () => {
    const r = updateProfileInputSchema.safeParse({ displayName: '​​' });
    expect(r.success).toBe(false);
  });
  test('bio strips NUL and lone surrogates, keeps newlines', () => {
    const r = updateProfileInputSchema.parse({ bio: 'a\u0000b\nc\uD800' });
    expect(r.bio).toBe('ab\nc�');
  });
  test('unknown keys are rejected (strict)', () => {
    expect(updateProfileInputSchema.safeParse({ bio: 'x', xp: 5 }).success).toBe(false);
  });
  test('reserved usernames are rejected case-insensitively', () => {
    const r = registerInputSchema.safeParse({ email: 'a@b.co', username: 'ADMIN', password: 'x'.repeat(12), acceptTerms: true });
    expect(r.success).toBe(false);
  });
});
