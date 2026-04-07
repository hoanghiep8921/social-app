import React from 'react';
import { Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import type { MainTabsParamList } from './types';
import { GuardianScreen, ScamCheckScreen } from '@/features/guardian';
import { NotificationsScreen } from '@/features/alerts';
import { CommunityScreen } from '@/features/community/screens/CommunityScreen';
import { SettingsScreen } from '@/features/auth';

const Tab = createBottomTabNavigator<MainTabsParamList>();

type TabIconName = React.ComponentProps<typeof Ionicons>['name'];

const tabIcons: Record<
  keyof MainTabsParamList,
  { icon: TabIconName; iconFocused: TabIconName; labelKey: string }
> = {
  Home: { icon: 'shield-outline', iconFocused: 'shield', labelKey: 'tabs.monitor' },
  Community: { icon: 'people-outline', iconFocused: 'people', labelKey: 'tabs.community' },
  Check: { icon: 'shield-checkmark-outline', iconFocused: 'shield-checkmark', labelKey: 'tabs.check' },
  Notifications: { icon: 'notifications-outline', iconFocused: 'notifications', labelKey: 'tabs.notifications' },
  Settings: { icon: 'settings-outline', iconFocused: 'settings', labelKey: 'tabs.settings' },
};

export function MainTabs() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  // iOS devices with home indicator need more bottom padding
  const bottomPadding = Platform.OS === 'ios' ? Math.max(insets.bottom, 8) : 8;
  const tabBarHeight = 56 + bottomPadding;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const config = tabIcons[route.name];
        return {
          headerShown: false,
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name={focused ? config.iconFocused : config.icon}
              size={22}
              color={color}
            />
          ),
          tabBarLabel: t(config.labelKey),
          tabBarActiveTintColor: '#0056D2',
          tabBarInactiveTintColor: '#74777F',
          tabBarLabelStyle: {
            fontFamily: 'Lexend_500Medium',
            fontSize: 11,
            marginTop: -2,
          },
          tabBarStyle: {
            backgroundColor: '#FAF8FF',
            borderTopColor: '#EDEDF7',
            borderTopWidth: 1,
            paddingTop: 8,
            paddingBottom: bottomPadding,
            height: tabBarHeight,
          },
          tabBarItemStyle: {
            minHeight: 48,
          },
        };
      }}
    >
      <Tab.Screen name="Home" component={GuardianScreen} />
      <Tab.Screen name="Community" component={CommunityScreen} />
      <Tab.Screen name="Check" component={ScamCheckScreen} />
      <Tab.Screen name="Notifications" component={NotificationsScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
