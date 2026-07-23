export type SportType = 'running' | 'swimming' | 'cycling' | 'other';

interface SportConfig {
  xpPerKm: number;
  baseXpPerMinute: number;
}

const SPORT_CONFIG: Record<SportType, SportConfig> = {
  running: { xpPerKm: 10, baseXpPerMinute: 1 },
  cycling: { xpPerKm: 4, baseXpPerMinute: 0.6 },
  swimming: { xpPerKm: 40, baseXpPerMinute: 2 },
  other: { xpPerKm: 6, baseXpPerMinute: 0.8 },
};

const DEFAULT_MAX_HEART_RATE = 190;
const MIN_INTENSITY_FACTOR = 0.8;
const MAX_INTENSITY_FACTOR = 1.5;

export function computeIntensityFactor(
  avgHeartRate: number | null | undefined,
  maxHeartRate: number = DEFAULT_MAX_HEART_RATE
): number {
  if (!avgHeartRate || avgHeartRate <= 0) return 1.0;
  const pctOfMax = avgHeartRate / maxHeartRate;
  const raw = MIN_INTENSITY_FACTOR + (pctOfMax - 0.5) * 1.4;
  return Math.min(MAX_INTENSITY_FACTOR, Math.max(MIN_INTENSITY_FACTOR, raw));
}

export interface ActivityInput {
  sportType: SportType;
  distanceMeters: number;
  durationSeconds: number;
  avgHeartRate?: number | null;
}

export interface RewardResult {
  xp: number;
  coins: number;
  intensityFactor: number;
}

export function computeReward(activity: ActivityInput): RewardResult {
  const cfg = SPORT_CONFIG[activity.sportType] ?? SPORT_CONFIG.other;
  const distanceKm = activity.distanceMeters / 1000;
  const durationMin = activity.durationSeconds / 60;
  const intensityFactor = computeIntensityFactor(activity.avgHeartRate);

  const rawXp = (distanceKm * cfg.xpPerKm + durationMin * cfg.baseXpPerMinute) * intensityFactor;
  const xp = Math.max(0, Math.round(rawXp));
  const coins = Math.max(0, Math.round(xp * 0.2) + 5);

  return { xp, coins, intensityFactor };
}
