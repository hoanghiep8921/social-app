import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import {
  SafeScreen,
  HeadlineText,
  TitleText,
  BodyText,
  LabelText,
  Card,
  Badge,
  Avatar,
} from '@/shared/ui';
import type { RiskLevel } from '@/shared/types';

// ---------------------------------------------------------------------------
// Mock data
// ---------------------------------------------------------------------------

interface RecentActivity {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
  time: string;
  level: RiskLevel;
}

const MOCK_STATS = {
  messagesScanned: 247,
  linksChecked: 89,
  threatsBlocked: 3,
};

const MOCK_ELDER = {
  name: 'Nguyen Van An',
  avatarUrl: null,
  online: true,
  lastActivity: '2 phut truoc',
};

const MOCK_RECENT_ACTIVITIES: RecentActivity[] = [
  {
    id: '1',
    icon: 'chatbubble-outline',
    description: 'SMS tu 0912xxx — An toan',
    time: '5 phut truoc',
    level: 'safe',
  },
  {
    id: '2',
    icon: 'link-outline',
    description: 'Lien ket bit.ly/xxx — Nguy hiem',
    time: '12 phut truoc',
    level: 'critical',
  },
  {
    id: '3',
    icon: 'chatbubble-outline',
    description: 'Tin nhan ngan hang — Dang ngo',
    time: '25 phut truoc',
    level: 'medium',
  },
  {
    id: '4',
    icon: 'mail-outline',
    description: 'SMS Viettel nap the — An toan',
    time: '1 gio truoc',
    level: 'safe',
  },
];

// ---------------------------------------------------------------------------
// Stat Card
// ---------------------------------------------------------------------------

interface StatCardProps {
  label: string;
  value: number;
}

const StatCard = React.memo(function StatCard({ label, value }: StatCardProps) {
  return (
    <Card variant="filled" className="flex-1 items-center px-3 py-4">
      <HeadlineText className="text-primary">{value}</HeadlineText>
      <LabelText className="mt-1 text-center text-body-sm">{label}</LabelText>
    </Card>
  );
});

// ---------------------------------------------------------------------------
// Activity Item
// ---------------------------------------------------------------------------

interface ActivityItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
  time: string;
  level: RiskLevel;
}

const ActivityItem = React.memo(function ActivityItem({
  icon,
  description,
  time,
  level,
}: ActivityItemProps) {
  return (
    <View className="flex-row items-center py-3">
      <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-surface-container">
        <Ionicons name={icon} size={20} color="#44464F" />
      </View>
      <View className="mr-3 flex-1">
        <BodyText numberOfLines={1}>{description}</BodyText>
        <LabelText className="text-body-sm">{time}</LabelText>
      </View>
      <Badge level={level} />
    </View>
  );
});

// ---------------------------------------------------------------------------
// Permission Card
// ---------------------------------------------------------------------------

interface PermissionCardProps {
  title: string;
  granted: boolean;
  icon: keyof typeof Ionicons.glyphMap;
}

const PermissionCard = React.memo(function PermissionCard({
  title,
  granted,
  icon,
}: PermissionCardProps) {
  return (
    <Card variant="outlined" className="mb-3 flex-row items-center px-4 py-4">
      <Ionicons
        name={icon}
        size={24}
        color={granted ? '#1B6D24' : '#74777F'}
      />
      <BodyText className="ml-3 flex-1">{title}</BodyText>
      {granted ? (
        <View className="flex-row items-center">
          <Ionicons name="checkmark-circle" size={20} color="#1B6D24" />
          <LabelText className="ml-1 text-secondary">Da cap</LabelText>
        </View>
      ) : (
        <Pressable className="min-h-[48px] min-w-[48px] items-center justify-center rounded-xl bg-primary-container px-4">
          <LabelText className="text-primary">Cap quyen</LabelText>
        </Pressable>
      )}
    </Card>
  );
});

// ---------------------------------------------------------------------------
// Guardian Screen
// ---------------------------------------------------------------------------

export function GuardianScreen() {
  const [isActive, setIsActive] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Pulse animation for active status
  const pulseOpacity = useSharedValue(1);

  React.useEffect(() => {
    if (isActive) {
      pulseOpacity.set(
        withRepeat(
          withSequence(
            withTiming(0.4, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
            withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
          ),
          -1,
          false,
        ),
      );
    } else {
      pulseOpacity.set(withTiming(1, { duration: 300 }));
    }
  }, [isActive, pulseOpacity]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.get(),
  }));

  const toggleScale = useSharedValue(1);

  const toggleAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: toggleScale.get() }],
  }));

  const handleToggle = useCallback(() => {
    setIsActive((prev) => !prev);
  }, []);

  const handleTogglePressIn = useCallback(() => {
    toggleScale.set(withTiming(0.96, { duration: 100 }));
  }, [toggleScale]);

  const handleTogglePressOut = useCallback(() => {
    toggleScale.set(withTiming(1, { duration: 150 }));
  }, [toggleScale]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  }, []);

  const renderActivityItem = useCallback(
    (item: RecentActivity) => (
      <ActivityItem
        key={item.id}
        icon={item.icon}
        description={item.description}
        time={item.time}
        level={item.level}
      />
    ),
    [],
  );

  return (
    <SafeScreen>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1"
        contentContainerClassName="px-5 pb-8"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <HeadlineText className="mb-5 mt-4">Che do Giam ho</HeadlineText>

        {/* Status Hero */}
        <View className="mb-6 items-center">
          <View className="relative mb-4 items-center justify-center">
            {/* Outer pulse ring */}
            {isActive ? (
              <Animated.View
                style={pulseStyle}
                className="absolute h-36 w-36 rounded-full bg-secondary-light"
              />
            ) : null}
            {/* Inner circle */}
            <View
              className={`h-28 w-28 items-center justify-center rounded-full ${
                isActive ? 'bg-secondary' : 'bg-outline-variant'
              }`}
            >
              <Ionicons
                name={isActive ? 'shield-checkmark' : 'shield-outline'}
                size={48}
                color="#FFFFFF"
              />
            </View>
          </View>
          <TitleText className={isActive ? 'text-secondary' : 'text-on-surface-variant'}>
            {isActive ? 'Dang bao ve' : 'Chua kich hoat'}
          </TitleText>
        </View>

        {/* Stats Row */}
        <View className="mb-6 flex-row gap-3">
          <StatCard label="Tin nhan da quet" value={MOCK_STATS.messagesScanned} />
          <StatCard label="Lien ket da kiem tra" value={MOCK_STATS.linksChecked} />
          <StatCard label="De doa da chan" value={MOCK_STATS.threatsBlocked} />
        </View>

        {/* Protected Person Card */}
        <Card variant="elevated" className="mb-6">
          <LabelText className="mb-3">Nguoi duoc bao ve</LabelText>
          <View className="flex-row items-center">
            <Avatar name={MOCK_ELDER.name} size="md" />
            <View className="ml-4 flex-1">
              <TitleText>{MOCK_ELDER.name}</TitleText>
              <View className="mt-1 flex-row items-center">
                <View
                  className={`mr-2 h-2.5 w-2.5 rounded-full ${
                    MOCK_ELDER.online ? 'bg-secondary' : 'bg-outline'
                  }`}
                />
                <LabelText>
                  {MOCK_ELDER.online ? 'Truc tuyen' : 'Ngoai tuyen'}
                </LabelText>
              </View>
              <LabelText className="mt-0.5 text-body-sm">
                Hoat dong: {MOCK_ELDER.lastActivity}
              </LabelText>
            </View>
          </View>
        </Card>

        {/* Recent Activity */}
        <Card variant="elevated" className="mb-6">
          <TitleText className="mb-2">Hoat dong gan day</TitleText>
          {MOCK_RECENT_ACTIVITIES.map(renderActivityItem)}
        </Card>

        {/* Toggle Button */}
        <Animated.View style={toggleAnimStyle} className="mb-6">
          <Pressable
            onPress={handleToggle}
            onPressIn={handleTogglePressIn}
            onPressOut={handleTogglePressOut}
            className={`min-h-[64px] flex-row items-center justify-center rounded-2xl px-6 ${
              isActive ? 'bg-error-light' : 'bg-secondary'
            }`}
          >
            <Ionicons
              name={isActive ? 'pause-circle-outline' : 'play-circle-outline'}
              size={28}
              color={isActive ? '#BA1A1A' : '#FFFFFF'}
            />
            <Text
              className={`ml-3 font-lexend-semibold text-title-md ${
                isActive ? 'text-error' : 'text-white'
              }`}
            >
              {isActive ? 'Tat Giam sat' : 'Bat Giam sat'}
            </Text>
          </Pressable>
        </Animated.View>

        {/* Permission Cards */}
        <TitleText className="mb-3">Quyen truy cap</TitleText>
        <PermissionCard
          title="Quyen truy cap SMS"
          granted={true}
          icon="chatbubble-ellipses-outline"
        />
        <PermissionCard
          title="Quyen truy cap thong bao"
          granted={false}
          icon="notifications-outline"
        />
      </ScrollView>
    </SafeScreen>
  );
}
