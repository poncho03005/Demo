import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchProgression } from '../../api/activities.api';
import { fetchAvatar } from '../../api/avatar.api';
import { fetchShopItems } from '../../api/shop.api';
import { simulateGarminActivity, syncGarminActivities } from '../../api/garmin.api';
import { MonkeyAvatar } from '../../components/MonkeyAvatar/MonkeyAvatar';
import { XpBar } from '../../components/XpBar';
import { CoinBalance } from '../../components/CoinBalance';
import { useAuthStore } from '../../state/authStore';
import { resolveEquippedAssetKeys } from '../../utils/avatarEquipped';
import { colors, radius, spacing } from '../../theme';

const DEV_SPORTS = [
  { sportType: 'running' as const, label: '🏃 Correr 5K', distanceMeters: 5000, durationSeconds: 1800, avgHeartRate: 150 },
  { sportType: 'swimming' as const, label: '🏊 Nadar 1K', distanceMeters: 1000, durationSeconds: 1500, avgHeartRate: 140 },
  { sportType: 'cycling' as const, label: '🚴 Bici 20K', distanceMeters: 20000, durationSeconds: 3600, avgHeartRate: 135 },
];

export function DashboardScreen() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const [simulating, setSimulating] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const progressionQuery = useQuery({ queryKey: ['progression'], queryFn: fetchProgression });
  const avatarQuery = useQuery({ queryKey: ['avatar'], queryFn: fetchAvatar });
  const shopItemsQuery = useQuery({ queryKey: ['shopItems'], queryFn: fetchShopItems });

  async function handleSimulate(sport: (typeof DEV_SPORTS)[number]) {
    setSimulating(sport.sportType);
    try {
      await simulateGarminActivity(sport);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['progression'] }),
        queryClient.invalidateQueries({ queryKey: ['activities'] }),
      ]);
    } finally {
      setSimulating(null);
    }
  }

  async function handleSync() {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const result = await syncGarminActivities();
      setSyncMessage(
        result.newActivities > 0
          ? `¡${result.newActivities} actividad(es) nueva(s)! +${result.xpGained} XP, +${result.coinsGained} 🪙`
          : 'Ya estás al día, no hay actividades nuevas.'
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['progression'] }),
        queryClient.invalidateQueries({ queryKey: ['activities'] }),
      ]);
    } catch {
      setSyncMessage('No se pudo sincronizar con Garmin.');
    } finally {
      setSyncing(false);
    }
  }

  if (progressionQuery.isLoading || avatarQuery.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const progression = progressionQuery.data;
  const equippedAssetKeys = resolveEquippedAssetKeys(avatarQuery.data?.avatar, shopItemsQuery.data?.items);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hola, {user?.displayName ?? 'atleta'} 👋</Text>
        <CoinBalance coins={progression?.coinBalance ?? 0} />
      </View>

      <View style={styles.avatarWrap}>
        <MonkeyAvatar size={200} equipped={equippedAssetKeys} />
      </View>

      {progression && (
        <XpBar
          level={progression.level}
          xpIntoLevel={progression.xpIntoLevel}
          xpNeededForNextLevel={progression.xpNeededForNextLevel}
        />
      )}

      <TouchableOpacity style={styles.syncButton} onPress={handleSync} disabled={syncing}>
        {syncing ? (
          <ActivityIndicator color={colors.text} />
        ) : (
          <Text style={styles.syncButtonText}>🔄 Sincronizar Garmin</Text>
        )}
      </TouchableOpacity>
      {syncMessage && <Text style={styles.syncMessage}>{syncMessage}</Text>}

      <View style={styles.devSection}>
        <Text style={styles.devTitle}>Simular actividad (modo desarrollo)</Text>
        <Text style={styles.devSubtitle}>
          Hasta que tengas acceso aprobado a Garmin Health API, usa esto para probar el flujo completo.
        </Text>
        {DEV_SPORTS.map((sport) => (
          <TouchableOpacity
            key={sport.sportType}
            style={styles.devButton}
            onPress={() => handleSimulate(sport)}
            disabled={simulating !== null}
          >
            <Text style={styles.devButtonText}>
              {simulating === sport.sportType ? 'Procesando...' : sport.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  center: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  greeting: { color: colors.text, fontSize: 18, fontWeight: '700' },
  avatarWrap: { alignItems: 'center', marginBottom: spacing.lg },
  devSection: {
    marginTop: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  devTitle: { color: colors.text, fontWeight: '700', marginBottom: spacing.xs },
  devSubtitle: { color: colors.textMuted, fontSize: 12, marginBottom: spacing.md, lineHeight: 16 },
  devButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    alignItems: 'center',
  },
  devButtonText: { color: colors.text, fontWeight: '600' },
  syncButton: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  syncButtonText: { color: colors.text, fontWeight: '700' },
  syncMessage: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: spacing.sm },
});
