import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ActivitiesStackParamList } from '../../navigation/MainTabs';
import { fetchActivity } from '../../api/activities.api';
import { colors, radius, spacing } from '../../theme';

type Props = NativeStackScreenProps<ActivitiesStackParamList, 'ActivityDetail'>;

const SPORT_LABEL: Record<string, string> = {
  running: 'Correr',
  swimming: 'Nadar',
  cycling: 'Bici',
  other: 'Actividad',
};

export function ActivityDetailScreen({ route }: Props) {
  const { activityId } = route.params;
  const { data, isLoading } = useQuery({
    queryKey: ['activity', activityId],
    queryFn: () => fetchActivity(activityId),
  });

  if (isLoading || !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const activity = data.activity;
  const distanceKm = (activity.distanceMeters / 1000).toFixed(2);
  const durationMin = Math.round(activity.durationSeconds / 60);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{SPORT_LABEL[activity.sportType] ?? activity.sportType}</Text>
      <Text style={styles.date}>{new Date(activity.startTime).toLocaleString()}</Text>

      <View style={styles.statsRow}>
        <Stat label="Distancia" value={`${distanceKm} km`} />
        <Stat label="Duración" value={`${durationMin} min`} />
        <Stat label="FC media" value={activity.avgHeartRate ? `${activity.avgHeartRate} lpm` : '—'} />
      </View>

      <View style={styles.rewardBox}>
        <Text style={styles.rewardTitle}>Recompensas ganadas</Text>
        <Text style={styles.rewardLine}>
          {distanceKm} km {SPORT_LABEL[activity.sportType]?.toLowerCase()}, {durationMin} min → +{activity.xpAwarded}{' '}
          XP, +{activity.coinsAwarded} 🪙
        </Text>
      </View>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  center: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' },
  title: { color: colors.text, fontSize: 24, fontWeight: '800' },
  date: { color: colors.textMuted, marginTop: spacing.xs, marginBottom: spacing.lg },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.lg },
  stat: { alignItems: 'center' },
  statValue: { color: colors.text, fontSize: 18, fontWeight: '700' },
  statLabel: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  rewardBox: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md },
  rewardTitle: { color: colors.text, fontWeight: '700', marginBottom: spacing.xs },
  rewardLine: { color: colors.textMuted, lineHeight: 20 },
});
