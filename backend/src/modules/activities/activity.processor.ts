import { z } from 'zod';
import { BadRequestError } from '../../shared/errors.js';
import { getProgression } from '../progression/progression.repo.js';
import { levelForTotalXp } from '../progression/level.service.js';
import { findActivityByGarminId, insertActivityAndAwardRewards } from './activities.repo.js';
import { computeReward, type SportType } from './xpCoin.calculator.js';

const SPORT_TYPES: SportType[] = ['running', 'swimming', 'cycling', 'other'];

export const normalizedActivitySchema = z.object({
  garminActivityId: z.string().min(1),
  sportType: z.string().transform((s) => s.toLowerCase()),
  distanceMeters: z.number().nonnegative(),
  durationSeconds: z.number().positive(),
  avgHeartRate: z.number().positive().nullable().optional(),
  startTime: z.string().min(1),
});

export type NormalizedActivity = z.infer<typeof normalizedActivitySchema>;

export interface ProcessResult {
  status: 'processed' | 'duplicate';
  activityId?: string;
  xp?: number;
  coins?: number;
}

function toSportType(raw: string): SportType {
  return (SPORT_TYPES as string[]).includes(raw) ? (raw as SportType) : 'other';
}

/**
 * Single entry point for turning a (already-normalized) activity payload into
 * XP/coins/level updates. Both the real Garmin webhook and the dev
 * simulate-webhook route funnel through this function, so they exercise
 * identical reward + idempotency logic.
 */
export function processActivity(userId: string, input: unknown): ProcessResult {
  const parsed = normalizedActivitySchema.safeParse(input);
  if (!parsed.success) {
    throw new BadRequestError(`Invalid activity payload: ${parsed.error.message}`);
  }
  const activity = parsed.data;

  const existing = findActivityByGarminId(userId, activity.garminActivityId);
  if (existing) {
    return { status: 'duplicate', activityId: existing.id };
  }

  const sportType = toSportType(activity.sportType);
  const { xp, coins } = computeReward({
    sportType,
    distanceMeters: activity.distanceMeters,
    durationSeconds: activity.durationSeconds,
    avgHeartRate: activity.avgHeartRate,
  });

  const progression = getProgression(userId);
  const currentXp = progression?.totalXp ?? 0;
  const currentCoins = progression?.coinBalance ?? 0;
  const newTotalXp = currentXp + xp;
  const newCoinBalance = currentCoins + coins;
  const newLevel = levelForTotalXp(newTotalXp);

  const activityId = insertActivityAndAwardRewards(
    {
      userId,
      garminActivityId: activity.garminActivityId,
      sportType,
      distanceMeters: activity.distanceMeters,
      durationSeconds: activity.durationSeconds,
      avgHeartRate: activity.avgHeartRate,
      startTime: activity.startTime,
      rawPayload: input,
      xp,
      coins,
    },
    newTotalXp,
    newLevel,
    newCoinBalance
  );

  return { status: 'processed', activityId, xp, coins };
}
