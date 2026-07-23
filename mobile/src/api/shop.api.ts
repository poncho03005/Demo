import { apiRequest } from './client';

export type ShopCategory = 'hat' | 'outfit' | 'background' | 'accessory';

export interface ShopItem {
  id: string;
  slug: string;
  name: string;
  category: ShopCategory;
  priceCoins: number;
  assetKey: string;
  rarity: string | null;
  isActive: boolean;
}

export function fetchShopItems() {
  return apiRequest<{ items: ShopItem[] }>('/shop/items');
}

export interface InventoryEntry {
  id: string;
  shopItemId: string;
  acquiredAt: string;
}

export function fetchInventory() {
  return apiRequest<{ inventory: InventoryEntry[] }>('/me/inventory');
}

export function purchaseItem(shopItemId: string) {
  return apiRequest<{ item: ShopItem; newCoinBalance: number }>('/shop/purchase', {
    method: 'POST',
    body: { shopItemId },
  });
}
