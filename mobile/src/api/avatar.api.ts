import { apiRequest } from './client';
import type { ShopCategory } from './shop.api';

export interface AvatarState {
  userId: string;
  equippedHatId: string | null;
  equippedOutfitId: string | null;
  equippedBackgroundId: string | null;
  equippedAccessoryId: string | null;
}

export function fetchAvatar() {
  return apiRequest<{ avatar: AvatarState }>('/me/avatar');
}

export function equipItem(slot: ShopCategory, shopItemId: string | null) {
  return apiRequest<{ avatar: AvatarState }>('/me/avatar/equip', {
    method: 'POST',
    body: { slot, shopItemId },
  });
}
