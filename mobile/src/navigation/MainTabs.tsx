import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { ActivityListScreen } from '../screens/activities/ActivityListScreen';
import { ActivityDetailScreen } from '../screens/activities/ActivityDetailScreen';
import { ShopScreen } from '../screens/shop/ShopScreen';
import { AvatarScreen } from '../screens/avatar/AvatarScreen';
import { colors } from '../theme';

export type ActivitiesStackParamList = {
  ActivityList: undefined;
  ActivityDetail: { activityId: string };
};

const ActivitiesStackNav = createNativeStackNavigator<ActivitiesStackParamList>();

function ActivitiesStack() {
  return (
    <ActivitiesStackNav.Navigator>
      <ActivitiesStackNav.Screen name="ActivityList" component={ActivityListScreen} options={{ title: 'Actividades' }} />
      <ActivitiesStackNav.Screen
        name="ActivityDetail"
        component={ActivityDetailScreen}
        options={{ title: 'Detalle' }}
      />
    </ActivitiesStackNav.Navigator>
  );
}

export type MainTabsParamList = {
  Dashboard: undefined;
  Activities: undefined;
  Shop: undefined;
  Avatar: undefined;
};

const Tab = createBottomTabNavigator<MainTabsParamList>();

const TAB_ICON: Record<keyof MainTabsParamList, string> = {
  Dashboard: '🏠',
  Activities: '📈',
  Shop: '🛍️',
  Avatar: '🐒',
};

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.background },
        tabBarIcon: () => <Text style={{ fontSize: 18 }}>{TAB_ICON[route.name as keyof MainTabsParamList]}</Text>,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Inicio' }} />
      <Tab.Screen name="Activities" component={ActivitiesStack} options={{ title: 'Actividades' }} />
      <Tab.Screen name="Shop" component={ShopScreen} options={{ title: 'Tienda' }} />
      <Tab.Screen name="Avatar" component={AvatarScreen} options={{ title: 'Mi Mono' }} />
    </Tab.Navigator>
  );
}
