import { BadRequestError, NotFoundError } from '../../shared/errors.js';
import { getInventoryItem, getShopItemById } from '../shop/shop.repo.js';
import { equipItem, getAvatarState, type AvatarSlot } from './avatar.repo.js';

const CATEGORY_TO_SLOT: Record<string, AvatarSlot> = {
  hat: 'hat',
  outfit: 'outfit',
  background: 'background',
  accessory: 'accessory',
};

export function getAvatar(userId: string) {
  return getAvatarState(userId);
}

export function equipOwnedItem(userId: string, shopItemId: string | null, slot: AvatarSlot) {
  if (shopItemId === null) {
    return equipItem(userId, slot, null);
  }

  const item = getShopItemById(shopItemId);
  if (!item) throw new NotFoundError('Shop item not found');

  const expectedSlot = CATEGORY_TO_SLOT[item.category];
  if (expectedSlot !== slot) {
    throw new BadRequestError(`Item category "${item.category}" does not match slot "${slot}"`);
  }

  const owned = getInventoryItem(userId, shopItemId);
  if (!owned) throw new BadRequestError('Item not owned');

  return equipItem(userId, slot, shopItemId);
}
