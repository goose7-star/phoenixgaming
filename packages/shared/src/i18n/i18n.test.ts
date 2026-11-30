import { expect, test } from 'bun:test';
import { translate } from './index';

test('translates nested keys with params', () => {
  expect(translate('en', 'home.greeting', { name: 'Ash' })).toBe('Welcome back, Ash');
});
test('handles keys containing dots (validation section)', () => {
  expect(translate('en', 'validation.username.invalid')).toContain('3–24');
});
test('falls back to key when missing', () => {
  expect(translate('en', 'nope.missing')).toBe('nope.missing');
});
