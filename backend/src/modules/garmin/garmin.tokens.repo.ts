import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { db } from '../../db/client.js';
import { garminConnections } from '../../db/schema.js';

export function saveGarminConnection(
  userId: string,
  garminUserId: string,
  accessToken: string,
  accessTokenSecret: string
) {
  db.insert(garminConnections)
    .values({ id: nanoid(), userId, garminUserId, accessToken, accessTokenSecret })
    .run();
}

export function findConnectionByGarminUserId(garminUserId: string) {
  return db
    .select()
    .from(garminConnections)
    .where(eq(garminConnections.garminUserId, garminUserId))
    .get();
}

export function findConnectionByUserId(userId: string) {
  return db.select().from(garminConnections).where(eq(garminConnections.userId, userId)).get();
}

/**
 * Used by the unofficial (username/password) Garmin login flow, where there
 * is no OAuth1.0a token/secret pair — instead `tokensJson` holds the
 * serialized Garmin Connect session tokens (see
 * garmin.unofficial.client.ts). Replaces any existing connection for the
 * user so re-connecting doesn't leave stale rows behind.
 */
export function upsertUnofficialGarminConnection(userId: string, garminUserId: string, tokensJson: string) {
  db.delete(garminConnections).where(eq(garminConnections.userId, userId)).run();
  db.insert(garminConnections)
    .values({ id: nanoid(), userId, garminUserId, accessToken: tokensJson, accessTokenSecret: '' })
    .run();
}

export function updateGarminConnectionTokens(userId: string, tokensJson: string) {
  db.update(garminConnections)
    .set({ accessToken: tokensJson })
    .where(eq(garminConnections.userId, userId))
    .run();
}
