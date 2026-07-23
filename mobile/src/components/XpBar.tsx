import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme';

interface XpBarProps {
  level: number;
  xpIntoLevel: number;
  xpNeededForNextLevel: number;
}

export function XpBar({ level, xpIntoLevel, xpNeededForNextLevel }: XpBarProps) {
  const pct = xpNeededForNextLevel > 0 ? Math.min(1, xpIntoLevel / xpNeededForNextLevel) : 1;

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.levelText}>Nivel {level}</Text>
        <Text style={styles.xpText}>
          {xpIntoLevel} / {xpNeededForNextLevel} XP
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%' },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  levelText: { color: colors.text, fontWeight: '700', fontSize: 16 },
  xpText: { color: colors.textMuted, fontSize: 13 },
  track: {
    height: 12,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.xp,
    borderRadius: radius.sm,
  },
});
