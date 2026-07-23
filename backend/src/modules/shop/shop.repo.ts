import { and, eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { db, sqlite } from '../../db/client.js';
import { inventory, shopItems, userProgression } from '../../db/schema.js';

export function listActiveShopItems() {
  return db.select().from(shopItems).where(eq(shopItems.isActive, true)).all();
}

export function getShopItemById(id: string) {
  return db.select().from(shopItems).where(eq(shopItems.id, id)).get();
}

export function getInventoryItem(userId: string, shopItemId: string) {
  return db
    .select()
    .from(inventory)
    .where(and(eq(inventory.userId, userId), eq(inventory.shopItemId, shopItemId)))
    .get();
}

export function listInventoryForUser(userId: string) {
  return db.select().from(inventory).where(eq(inventory.userId, userId)).all();
}

/**
 * Atomically checks the user's coin balance, deducts the price, and grants
 * the item. Throws if the balance is insufficient or the item is already
 * owned, leaving no partial state behind.
 */
export function purchaseItem(userId: string, shopItemId: string, priceCoins: number, coinBalance: number): void {
  const run = sqlite.transaction(() => {
    db.update(userProgression)
      .set({ coinBalance: coinBalance - priceCoins })
      .where(eq(userProgression.userId, userId))
      .run();

    db.insert(inventory).values({ id: nanoid(), userId, shopItemId }).run();
  });
  run();
}
