import React from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ActivitiesStackParamList } from '../../navigation/MainTabs';
import { fetchActivities } from '../../api/activities.api';
import { ActivityCard } from '../../components/ActivityCard';
import { colors, spacing } from '../../theme';

type Props = NativeStackScreenProps<ActivitiesStackParamList, 'ActivityList'>;

export function ActivityListScreen({ navigation }: Props) {
  const { data, isLoading } = useQuery({ queryKey: ['activities'], queryFn: fetchActivities });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={data?.activities ?? []}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <ActivityCard activity={item} onPress={() => navigation.navigate('ActivityDetail', { activityId: item.id })} />
      )}
      ListEmptyComponent={
        <Text style={styles.empty}>
          Aún no hay actividades. Sincroniza Garmin o simula una desde el Dashboard.
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  center: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },
});
