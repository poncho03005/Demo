import { eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { avatarState } from '../../db/schema.js';

const SLOT_COLUMN = {
  hat: 'equippedHatId',
  outfit: 'equippedOutfitId',
  background: 'equippedBackgroundId',
  accessory: 'equippedAccessoryId',
} as const;

export type AvatarSlot = keyof typeof SLOT_COLUMN;

export function getAvatarState(userId: string) {
  const existing = db.select().from(avatarState).where(eq(avatarState.userId, userId)).get();
  if (existing) return existing;

  db.insert(avatarState).values({ userId }).run();
  return db.select().from(avatarState).where(eq(avatarState.userId, userId)).get()!;
}

export function equipItem(userId: string, slot: AvatarSlot, shopItemId: string | null) {
  getAvatarState(userId); // ensures a row exists
  const column = SLOT_COLUMN[slot];
  db.update(avatarState)
    .set({ [column]: shopItemId })
    .where(eq(avatarState.userId, userId))
    .run();
  return getAvatarState(userId);
}
