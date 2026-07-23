import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme';

export function CoinBalance({ coins }: { coins: number }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.coinIcon}>🪙</Text>
      <Text style={styles.text}>{coins}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    gap: spacing.xs,
  },
  coinIcon: { fontSize: 16 },
  text: { color: colors.coin, fontWeight: '700', fontSize: 15 },
});
