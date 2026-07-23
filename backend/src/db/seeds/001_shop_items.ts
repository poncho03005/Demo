import { nanoid } from 'nanoid';
import { db } from '../client.js';
import { shopItems } from '../schema.js';

export const SHOP_SEED_ITEMS = [
  { slug: 'hat_cap', name: 'Gorra deportiva', category: 'hat', priceCoins: 50, assetKey: 'hat_cap', rarity: 'common' },
  { slug: 'hat_wizard', name: 'Sombrero de mago', category: 'hat', priceCoins: 300, assetKey: 'hat_wizard', rarity: 'epic' },
  { slug: 'hat_bandana', name: 'Bandana', category: 'hat', priceCoins: 80, assetKey: 'hat_bandana', rarity: 'common' },
  { slug: 'outfit_tracksuit', name: 'Chándal', category: 'outfit', priceCoins: 120, assetKey: 'outfit_tracksuit', rarity: 'common' },
  { slug: 'outfit_superhero', name: 'Traje de superhéroe', category: 'outfit', priceCoins: 400, assetKey: 'outfit_superhero', rarity: 'epic' },
  { slug: 'outfit_swimsuit', name: 'Traje de baño', category: 'outfit', priceCoins: 100, assetKey: 'outfit_swimsuit', rarity: 'common' },
  { slug: 'background_beach', name: 'Fondo playa', category: 'background', priceCoins: 150, assetKey: 'background_beach', rarity: 'rare' },
  { slug: 'background_mountain', name: 'Fondo montaña', category: 'background', priceCoins: 150, assetKey: 'background_mountain', rarity: 'rare' },
  { slug: 'background_city', name: 'Fondo ciudad', category: 'background', priceCoins: 100, assetKey: 'background_city', rarity: 'common' },
  { slug: 'accessory_glasses', name: 'Lentes de sol', category: 'accessory', priceCoins: 60, assetKey: 'accessory_glasses', rarity: 'common' },
  { slug: 'accessory_medal', name: 'Medalla de oro', category: 'accessory', priceCoins: 250, assetKey: 'accessory_medal', rarity: 'rare' },
  { slug: 'accessory_wristband', name: 'Muñequera', category: 'accessory', priceCoins: 40, assetKey: 'accessory_wristband', rarity: 'common' },
] as const;

export function seedShopItems() {
  for (const item of SHOP_SEED_ITEMS) {
    const existing = db
      .select()
      .from(shopItems)
      .all()
      .find((row) => row.slug === item.slug);
    if (existing) continue;
    db.insert(shopItems)
      .values({ id: nanoid(), isActive: true, ...item })
      .run();
  }
}
