import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchAvatar, equipItem } from '../../api/avatar.api';
import { fetchInventory, fetchShopItems, type ShopCategory } from '../../api/shop.api';
import { MonkeyAvatar } from '../../components/MonkeyAvatar/MonkeyAvatar';
import { resolveEquippedAssetKeys } from '../../utils/avatarEquipped';
import { colors, radius, spacing } from '../../theme';

const CATEGORIES: { key: ShopCategory; label: string }[] = [
  { key: 'hat', label: 'Sombrero' },
  { key: 'outfit', label: 'Traje' },
  { key: 'background', label: 'Fondo' },
  { key: 'accessory', label: 'Accesorio' },
];

export function AvatarScreen() {
  const queryClient = useQueryClient();
  const avatarQuery = useQuery({ queryKey: ['avatar'], queryFn: fetchAvatar });
  const itemsQuery = useQuery({ queryKey: ['shopItems'], queryFn: fetchShopItems });
  const inventoryQuery = useQuery({ queryKey: ['inventory'], queryFn: fetchInventory });

  if (avatarQuery.isLoading || itemsQuery.isLoading || inventoryQuery.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const items = itemsQuery.data?.items ?? [];
  const ownedItemIds = new Set(inventoryQuery.data?.inventory.map((i) => i.shopItemId) ?? []);
  const equipped = resolveEquippedAssetKeys(avatarQuery.data?.avatar, items);

  const equippedIdByCategory: Record<ShopCategory, string | null | undefined> = {
    hat: avatarQuery.data?.avatar.equippedHatId,
    outfit: avatarQuery.data?.avatar.equippedOutfitId,
    background: avatarQuery.data?.avatar.equippedBackgroundId,
    accessory: avatarQuery.data?.avatar.equippedAccessoryId,
  };

  async function handleUnequip(slot: ShopCategory) {
    await equipItem(slot, null);
    await queryClient.invalidateQueries({ queryKey: ['avatar'] });
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.avatarWrap}>
        <MonkeyAvatar size={240} equipped={equipped} />
      </View>

      {CATEGORIES.map(({ key, label }) => {
        const ownedInCategory = items.filter((i) => i.category === key && ownedItemIds.has(i.id));
        const equippedId = equippedIdByCategory[key];

        return (
          <View key={key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{label}</Text>
              {equippedId && (
                <TouchableOpacity onPress={() => handleUnequip(key)}>
                  <Text style={styles.unequip}>Quitar</Text>
                </TouchableOpacity>
              )}
            </View>
            {ownedInCategory.length === 0 ? (
              <Text style={styles.empty}>Aún no tienes nada de esta categoría. Visita la tienda.</Text>
            ) : (
              <View style={styles.chipsRow}>
                {ownedInCategory.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.chip, equippedId === item.id && styles.chipActive]}
                    onPress={async () => {
                      await equipItem(key, item.id);
                      await queryClient.invalidateQueries({ queryKey: ['avatar'] });
                    }}
                  >
                    <Text style={styles.chipText}>{item.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  center: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' },
  avatarWrap: { alignItems: 'center', marginBottom: spacing.lg },
  section: { marginBottom: spacing.lg },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  sectionTitle: { color: colors.text, fontWeight: '700', fontSize: 15 },
  unequip: { color: colors.danger, fontSize: 13 },
  empty: { color: colors.textMuted, fontSize: 12 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  chipActive: { borderColor: colors.primary },
  chipText: { color: colors.text, fontSize: 12, fontWeight: '600' },
});
