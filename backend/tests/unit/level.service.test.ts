import { describe, expect, it } from 'vitest';
import { computeLevelProgress, levelForTotalXp, xpRequiredForLevel } from '../../src/modules/progression/level.service.js';

describe('xpRequiredForLevel', () => {
  it('requires 0 xp for level 1', () => {
    expect(xpRequiredForLevel(1)).toBe(0);
  });

  it('increases with level', () => {
    expect(xpRequiredForLevel(3)).toBeGreaterThan(xpRequiredForLevel(2));
    expect(xpRequiredForLevel(10)).toBeGreaterThan(xpRequiredForLevel(5));
  });
});

describe('levelForTotalXp', () => {
  it('starts at level 1 with 0 xp', () => {
    expect(levelForTotalXp(0)).toBe(1);
  });

  it('advances to the correct level as xp crosses thresholds', () => {
    const level2Threshold = xpRequiredForLevel(2);
    expect(levelForTotalXp(level2Threshold - 1)).toBe(1);
    expect(levelForTotalXp(level2Threshold)).toBe(2);
  });
});

describe('computeLevelProgress', () => {
  it('reports progress within the current level', () => {
    const progress = computeLevelProgress(50);
    expect(progress.level).toBe(1);
    expect(progress.xpIntoLevel).toBe(50);
    expect(progress.xpNeededForNextLevel).toBe(xpRequiredForLevel(2));
  });
});
