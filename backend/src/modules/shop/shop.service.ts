import { BadRequestError, ConflictError, NotFoundError } from '../../shared/errors.js';
import { getProgression } from '../progression/progression.repo.js';
import { getInventoryItem, getShopItemById, purchaseItem } from './shop.repo.js';

export function purchaseShopItem(userId: string, shopItemId: string) {
  const item = getShopItemById(shopItemId);
  if (!item || !item.isActive) throw new NotFoundError('Shop item not found');

  const alreadyOwned = getInventoryItem(userId, shopItemId);
  if (alreadyOwned) throw new ConflictError('Item already owned');

  const progression = getProgression(userId);
  const coinBalance = progression?.coinBalance ?? 0;
  if (coinBalance < item.priceCoins) {
    throw new BadRequestError('Insufficient coin balance');
  }

  purchaseItem(userId, shopItemId, item.priceCoins, coinBalance);
  return { item, newCoinBalance: coinBalance - item.priceCoins };
}
