import React, { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchInventory, fetchShopItems, purchaseItem, type ShopCategory } from '../../api/shop.api';
import { fetchAvatar, equipItem } from '../../api/avatar.api';
import { fetchProgression } from '../../api/activities.api';
import { ShopItemCard } from '../../components/ShopItemCard';
import { CoinBalance } from '../../components/CoinBalance';
import { colors, spacing } from '../../theme';

const CATEGORIES: { key: ShopCategory; label: string }[] = [
  { key: 'hat', label: 'Sombreros' },
  { key: 'outfit', label: 'Trajes' },
  { key: 'background', label: 'Fondos' },
  { key: 'accessory', label: 'Accesorios' },
];

export function ShopScreen() {
  const [category, setCategory] = useState<ShopCategory>('hat');
  const queryClient = useQueryClient();

  const itemsQuery = useQuery({ queryKey: ['shopItems'], queryFn: fetchShopItems });
  const inventoryQuery = useQuery({ queryKey: ['inventory'], queryFn: fetchInventory });
  const avatarQuery = useQuery({ queryKey: ['avatar'], queryFn: fetchAvatar });
  const progressionQuery = useQuery({ queryKey: ['progression'], queryFn: fetchProgression });

  const ownedItemIds = new Set(inventoryQuery.data?.inventory.map((i) => i.shopItemId) ?? []);
  const equippedIdForCategory: Record<ShopCategory, string | null | undefined> = {
    hat: avatarQuery.data?.avatar.equippedHatId,
    outfit: avatarQuery.data?.avatar.equippedOutfitId,
    background: avatarQuery.data?.avatar.equippedBackgroundId,
    accessory: avatarQuery.data?.avatar.equippedAccessoryId,
  };

  async function invalidateShopRelated() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['inventory'] }),
      queryClient.invalidateQueries({ queryKey: ['avatar'] }),
      queryClient.invalidateQueries({ queryKey: ['progression'] }),
    ]);
  }

  async function handlePurchase(shopItemId: string) {
    await purchaseItem(shopItemId);
    await invalidateShopRelated();
  }

  async function handleEquip(shopItemId: string) {
    await equipItem(category, shopItemId);
    await invalidateShopRelated();
  }

  if (itemsQuery.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const itemsInCategory = (itemsQuery.data?.items ?? []).filter((i) => i.category === category);
  const coinBalance = progressionQuery.data?.coinBalance ?? 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Tienda</Text>
        <CoinBalance coins={coinBalance} />
      </View>

      <View style={styles.tabs}>
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c.key}
            style={[styles.tab, category === c.key && styles.tabActive]}
            onPress={() => setCategory(c.key)}
          >
            <Text style={[styles.tabText, category === c.key && styles.tabTextActive]}>{c.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={itemsInCategory}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => (
          <ShopItemCard
            item={item}
            owned={ownedItemIds.has(item.id)}
            equipped={equippedIdForCategory[category] === item.id}
            canAfford={coinBalance >= item.priceCoins}
            onPurchase={() => handlePurchase(item.id)}
            onEquip={() => handleEquip(item.id)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    paddingBottom: spacing.sm,
  },
  title: { color: colors.text, fontSize: 22, fontWeight: '800' },
  tabs: { flexDirection: 'row', paddingHorizontal: spacing.md, marginBottom: spacing.sm },
  tab: { flex: 1, paddingVertical: spacing.sm, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: colors.surface },
  tabText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  tabTextActive: { color: colors.text },
  grid: { paddingHorizontal: spacing.sm, paddingBottom: spacing.lg },
});
