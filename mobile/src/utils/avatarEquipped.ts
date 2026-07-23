import type { AvatarState } from '../api/avatar.api';
import type { ShopItem } from '../api/shop.api';
import type { EquippedAssetKeys } from '../components/MonkeyAvatar/MonkeyAvatar';

/**
 * The backend's avatar_state only stores equipped shop_item ids (see
 * backend/src/modules/avatar/avatar.repo.ts). MonkeyAvatar renders by
 * asset_key, so this resolves ids -> asset_key using the shop catalog.
 */
export function resolveEquippedAssetKeys(
  avatar: AvatarState | undefined,
  items: ShopItem[] | undefined
): EquippedAssetKeys {
  if (!avatar || !items) return {};
  const byId = new Map(items.map((item) => [item.id, item]));
  return {
    hatKey: avatar.equippedHatId ? byId.get(avatar.equippedHatId)?.assetKey : null,
    outfitKey: avatar.equippedOutfitId ? byId.get(avatar.equippedOutfitId)?.assetKey : null,
    backgroundKey: avatar.equippedBackgroundId ? byId.get(avatar.equippedBackgroundId)?.assetKey : null,
    accessoryKey: avatar.equippedAccessoryId ? byId.get(avatar.equippedAccessoryId)?.assetKey : null,
  };
}
