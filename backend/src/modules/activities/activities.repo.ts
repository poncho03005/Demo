import { and, desc, eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { db, sqlite } from '../../db/client.js';
import { activities, coinLedger, userProgression, xpLedger } from '../../db/schema.js';
import type { SportType } from './xpCoin.calculator.js';

export interface NewActivityRecord {
  userId: string;
  garminActivityId: string;
  sportType: SportType;
  distanceMeters: number;
  durationSeconds: number;
  avgHeartRate?: number | null;
  startTime: string;
  rawPayload: unknown;
  xp: number;
  coins: number;
}

export function findActivityByGarminId(userId: string, garminActivityId: string) {
  return db
    .select()
    .from(activities)
    .where(and(eq(activities.userId, userId), eq(activities.garminActivityId, garminActivityId)))
    .get();
}

export function listActivitiesForUser(userId: string) {
  return db
    .select()
    .from(activities)
    .where(eq(activities.userId, userId))
    .orderBy(desc(activities.startTime))
    .all();
}

export function getActivityById(userId: string, activityId: string) {
  return db
    .select()
    .from(activities)
    .where(and(eq(activities.userId, userId), eq(activities.id, activityId)))
    .get();
}

/**
 * Writes the activity + ledger rows + updated progression cache in a single
 * transaction so a partial failure never awards XP/coins without a matching
 * activity record (or vice versa).
 */
export function insertActivityAndAwardRewards(
  input: NewActivityRecord,
  newTotalXp: number,
  newLevel: number,
  newCoinBalance: number
): string {
  const activityId = nanoid();

  const run = sqlite.transaction(() => {
    db.insert(activities)
      .values({
        id: activityId,
        userId: input.userId,
        garminActivityId: input.garminActivityId,
        sportType: input.sportType,
        distanceMeters: input.distanceMeters,
        durationSeconds: input.durationSeconds,
        avgHeartRate: input.avgHeartRate ?? null,
        startTime: input.startTime,
        rawPayload: JSON.stringify(input.rawPayload),
        xpAwarded: input.xp,
        coinsAwarded: input.coins,
      })
      .run();

    db.insert(xpLedger)
      .values({
        id: nanoid(),
        userId: input.userId,
        activityId,
        deltaXp: input.xp,
        reason: `activity:${input.sportType}`,
      })
      .run();

    db.insert(coinLedger)
      .values({
        id: nanoid(),
        userId: input.userId,
        activityId,
        deltaCoins: input.coins,
        reason: `activity:${input.sportType}`,
      })
      .run();

    db.update(userProgression)
      .set({ totalXp: newTotalXp, level: newLevel, coinBalance: newCoinBalance })
      .where(eq(userProgression.userId, input.userId))
      .run();
  });

  run();
  return activityId;
}
