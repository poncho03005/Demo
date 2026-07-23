import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../state/authStore';
import { fetchMe } from '../api/auth.api';
import { AuthStack } from './AuthStack';
import { MainTabs } from './MainTabs';
import { GarminConnectScreen } from '../screens/auth/GarminConnectScreen';
import { colors } from '../theme';

/**
 * Auth stack (no session) -> GarminConnectScreen (session but Garmin not
 * linked yet) -> MainTabs (fully set up). See plan section 3.1.
 */
export function RootNavigator() {
  const { token, isHydrated } = useAuthStore();
  const meQuery = useQuery({ queryKey: ['me'], queryFn: fetchMe, enabled: Boolean(token) });

  if (!isHydrated || (token && meQuery.isLoading)) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!token ? <AuthStack /> : meQuery.data?.garminConnected ? <MainTabs /> : <GarminConnectScreen />}
    </NavigationContainer>
  );
}
