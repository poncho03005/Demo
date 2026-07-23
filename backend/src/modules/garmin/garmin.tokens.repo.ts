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
