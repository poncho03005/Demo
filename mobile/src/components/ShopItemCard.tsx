import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radius, spacing } from '../theme';
import type { ShopItem } from '../api/shop.api';
import { ACCESSORY_ASSETS, BACKGROUND_ASSETS, HAT_ASSETS, OUTFIT_ASSETS } from './MonkeyAvatar/assetMap';

const ASSET_MAP_BY_CATEGORY = {
  hat: HAT_ASSETS,
  outfit: OUTFIT_ASSETS,
  background: BACKGROUND_ASSETS,
  accessory: ACCESSORY_ASSETS,
} as const;

interface ShopItemCardProps {
  item: ShopItem;
  owned: boolean;
  equipped: boolean;
  canAfford: boolean;
  onPurchase: () => void;
  onEquip: () => void;
}

export function ShopItemCard({ item, owned, equipped, canAfford, onPurchase, onEquip }: ShopItemCardProps) {
  const preview = ASSET_MAP_BY_CATEGORY[item.category]?.[item.assetKey];

  return (
    <View style={[styles.card, equipped && styles.cardEquipped]}>
      {preview && <Image source={preview} style={styles.preview} />}
      <Text style={styles.name}>{item.name}</Text>
      {item.rarity && <Text style={styles.rarity}>{item.rarity}</Text>}

      {owned ? (
        <TouchableOpacity
          style={[styles.button, equipped && styles.buttonEquipped]}
          onPress={onEquip}
          disabled={equipped}
        >
          <Text style={styles.buttonText}>{equipped ? 'Equipado' : 'Equipar'}</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={[styles.button, !canAfford && styles.buttonDisabled]}
          onPress={onPurchase}
          disabled={!canAfford}
        >
          <Text style={styles.buttonText}>{item.priceCoins} 🪙</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    margin: spacing.xs,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  cardEquipped: { borderColor: colors.primary },
  preview: { width: 64, height: 64, marginBottom: spacing.sm, resizeMode: 'contain' },
  name: { color: colors.text, fontWeight: '600', fontSize: 13, textAlign: 'center' },
  rarity: { color: colors.textMuted, fontSize: 11, marginTop: 2, textTransform: 'capitalize' },
  button: {
    marginTop: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  buttonEquipped: { backgroundColor: colors.xp },
  buttonDisabled: { backgroundColor: colors.textMuted, opacity: 0.5 },
  buttonText: { color: colors.text, fontWeight: '700', fontSize: 12 },
});
