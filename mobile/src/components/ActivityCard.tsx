import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radius, spacing } from '../theme';
import type { Activity } from '../api/activities.api';

const SPORT_ICON: Record<Activity['sportType'], string> = {
  running: '🏃',
  swimming: '🏊',
  cycling: '🚴',
  other: '🏅',
};

const SPORT_LABEL: Record<Activity['sportType'], string> = {
  running: 'Correr',
  swimming: 'Nadar',
  cycling: 'Bici',
  other: 'Actividad',
};

interface ActivityCardProps {
  activity: Activity;
  onPress?: () => void;
}

export function ActivityCard({ activity, onPress }: ActivityCardProps) {
  const distanceKm = (activity.distanceMeters / 1000).toFixed(2);
  const durationMin = Math.round(activity.durationSeconds / 60);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} disabled={!onPress}>
      <Text style={styles.icon}>{SPORT_ICON[activity.sportType]}</Text>
      <View style={styles.info}>
        <Text style={styles.title}>{SPORT_LABEL[activity.sportType]}</Text>
        <Text style={styles.subtitle}>
          {distanceKm} km · {durationMin} min
        </Text>
      </View>
      <View style={styles.rewards}>
        <Text style={styles.xp}>+{activity.xpAwarded} XP</Text>
        <Text style={styles.coins}>+{activity.coinsAwarded} 🪙</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  icon: { fontSize: 28 },
  info: { flex: 1 },
  title: { color: colors.text, fontWeight: '700', fontSize: 15 },
  subtitle: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  rewards: { alignItems: 'flex-end' },
  xp: { color: colors.xp, fontWeight: '700', fontSize: 13 },
  coins: { color: colors.coin, fontSize: 13, marginTop: 2 },
});
