import { describe, expect, test } from 'bun:test';
import { levelFromXp, levelProgress, xpForLevel, MAX_LEVEL } from './progression';

describe('progression curve', () => {
  test('level 1 at 0 xp', () => {
    expect(levelFromXp(0)).toBe(1);
    expect(xpForLevel(1)).toBe(0);
  });
  test('curve is strictly increasing', () => {
    for (let l = 2; l <= MAX_LEVEL; l++) expect(xpForLevel(l)).toBeGreaterThan(xpForLevel(l - 1));
  });
  test('levelFromXp is consistent with xpForLevel at boundaries', () => {
    for (const l of [2, 5, 10, 50]) {
      expect(levelFromXp(xpForLevel(l))).toBe(l);
      expect(levelFromXp(xpForLevel(l) - 1)).toBe(l - 1);
    }
  });
  test('progress ratio in [0,1)', () => {
    const p = levelProgress(150);
    expect(p.level).toBe(2);
    expect(p.ratio).toBeGreaterThanOrEqual(0);
    expect(p.ratio).toBeLessThan(1);
  });
  test('caps at max level', () => {
    expect(levelFromXp(Number.MAX_SAFE_INTEGER)).toBe(MAX_LEVEL);
  });
});
