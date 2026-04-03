import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import type { MainTabsParamList } from './types';
import { GuardianScreen, ScamCheckScreen } from '@/features/guardian';
import { NotificationsScreen } from '@/features/alerts';
import { ChatScreen } from '@/features/chat';
import { SettingsScreen } from '@/features/auth';

const Tab = createBottomTabNavigator<MainTabsParamList>();

type TabIconName = React.ComponentProps<typeof Ionicons>['name'];

const tabConfig: Record<
  keyof MainTabsParamList,
  { label: string; icon: TabIconName; iconFocused: TabIconName }
> = {
  Home: {
    label: 'Trang chu',
    icon: 'home-outline',
    iconFocused: 'home',
  },
  Check: {
    label: 'Kiem tra',
    icon: 'shield-checkmark-outline',
    iconFocused: 'shield-checkmark',
  },
  Monitor: {
    label: 'Giam sat',
    icon: 'eye-outline',
    iconFocused: 'eye',
  },
  Notifications: {
    label: 'Thong bao',
    icon: 'notifications-outline',
    iconFocused: 'notifications',
  },
  Settings: {
    label: 'Cai dat',
    icon: 'settings-outline',
    iconFocused: 'settings',
  },
};

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const config = tabConfig[route.name];
        return {
          headerShown: false,
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name={focused ? config.iconFocused : config.icon}
              size={24}
              color={color}
            />
          ),
          tabBarLabel: config.label,
          tabBarActiveTintColor: '#0056D2',
          tabBarInactiveTintColor: '#44464F',
          tabBarLabelStyle: {
            fontFamily: 'Lexend_500Medium',
            fontSize: 12,
          },
          tabBarStyle: {
            backgroundColor: '#FAF8FF',
            borderTopColor: '#EDEDF7',
            paddingBottom: 4,
            height: 64,
          },
          tabBarItemStyle: {
            paddingTop: 4,
            minHeight: 48,
          },
        };
      }}
    >
      <Tab.Screen name="Home" component={ChatScreen} />
      <Tab.Screen name="Check" component={ScamCheckScreen} />
      <Tab.Screen name="Monitor" component={GuardianScreen} />
      <Tab.Screen name="Notifications" component={NotificationsScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
