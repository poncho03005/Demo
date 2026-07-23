/**
 * Cumulative XP required to REACH a given level (level 1 requires 0 XP).
 * Uses a classic increasing-threshold RPG curve: floor(100 * n^1.5).
 */
export function xpRequiredForLevel(level: number): number {
  if (level <= 1) return 0;
  return Math.floor(100 * Math.pow(level - 1, 1.5));
}

export function levelForTotalXp(totalXp: number): number {
  let level = 1;
  while (xpRequiredForLevel(level + 1) <= totalXp) {
    level += 1;
  }
  return level;
}

export interface LevelProgress {
  level: number;
  totalXp: number;
  currentLevelFloorXp: number;
  nextLevelXp: number;
  xpIntoLevel: number;
  xpNeededForNextLevel: number;
}

export function computeLevelProgress(totalXp: number): LevelProgress {
  const level = levelForTotalXp(totalXp);
  const currentLevelFloorXp = xpRequiredForLevel(level);
  const nextLevelXp = xpRequiredForLevel(level + 1);
  return {
    level,
    totalXp,
    currentLevelFloorXp,
    nextLevelXp,
    xpIntoLevel: totalXp - currentLevelFloorXp,
    xpNeededForNextLevel: nextLevelXp - currentLevelFloorXp,
  };
}
