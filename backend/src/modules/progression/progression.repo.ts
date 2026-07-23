import { eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { userProgression } from '../../db/schema.js';

export interface Progression {
  userId: string;
  totalXp: number;
  level: number;
  coinBalance: number;
}

export function getProgression(userId: string): Progression | undefined {
  return db.select().from(userProgression).where(eq(userProgression.userId, userId)).get();
}

export function setProgression(userId: string, totalXp: number, level: number, coinBalance: number): void {
  db.update(userProgression)
    .set({ totalXp, level, coinBalance })
    .where(eq(userProgression.userId, userId))
    .run();
}
