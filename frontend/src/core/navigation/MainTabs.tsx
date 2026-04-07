import React, { useCallback } from 'react';
import { Platform, View, Text, Pressable } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  FadeIn,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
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

// ---------------------------------------------------------------------------
// Animated Tab Item
// ---------------------------------------------------------------------------

interface TabItemProps {
  routeName: keyof MainTabsParamList;
  isFocused: boolean;
  onPress: () => void;
  onLongPress: () => void;
  label: string;
}

function TabItem({ routeName, isFocused, onPress, onLongPress, label }: TabItemProps) {
  const scale = useSharedValue(1);
  const config = tabIcons[routeName];

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const handlePress = useCallback(() => {
    scale.set(withSpring(0.8, { damping: 10, stiffness: 400 }));
    setTimeout(() => scale.set(withSpring(1, { damping: 8, stiffness: 300 })), 80);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  }, [onPress, scale]);

  return (
    <Pressable
      onPress={handlePress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={label}
      className="flex-1 items-center justify-center pt-2 pb-1"
      style={{ minHeight: 48 }}
    >
      <Animated.View style={iconStyle} className="items-center">
        <Ionicons
          name={isFocused ? config.iconFocused : config.icon}
          size={22}
          color={isFocused ? '#0056D2' : '#74777F'}
        />
      </Animated.View>
      {/* Active indicator dot */}
      {isFocused ? (
        <Animated.View
          entering={FadeIn.duration(200)}
          className="mt-1 h-1 w-4 rounded-full bg-primary"
        />
      ) : (
        <View className="mt-1 h-1 w-4" />
      )}
      <Text
        className={`mt-0.5 font-lexend-medium text-[10px] ${
          isFocused ? 'text-primary' : 'text-on-surface-variant'
        }`}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Custom Tab Bar
// ---------------------------------------------------------------------------

function AnimatedTabBar({ state, navigation }: BottomTabBarProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === 'ios' ? Math.max(insets.bottom, 8) : 8;

  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: '#FAF8FF',
        borderTopColor: '#EDEDF7',
        borderTopWidth: 1,
        paddingTop: 4,
        paddingBottom: bottomPadding,
      }}
    >
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const routeName = route.name as keyof MainTabsParamList;
        const config = tabIcons[routeName];

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({ type: 'tabLongPress', target: route.key });
        };

        return (
          <TabItem
            key={route.key}
            routeName={routeName}
            isFocused={isFocused}
            onPress={onPress}
            onLongPress={onLongPress}
            label={t(config.labelKey)}
          />
        );
      })}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main Tabs
// ---------------------------------------------------------------------------

export function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <AnimatedTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={GuardianScreen} />
      <Tab.Screen name="Community" component={CommunityScreen} />
      <Tab.Screen name="Check" component={ScamCheckScreen} />
      <Tab.Screen name="Notifications" component={NotificationsScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
