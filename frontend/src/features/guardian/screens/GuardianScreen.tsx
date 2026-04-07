import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, Pressable, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
  withSpring,
  Easing,
  FadeInDown,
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
  Button,
} from '@/shared/ui';
import type { RiskLevel, RiskEvent } from '@/shared/types';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '@/core/providers/AuthProvider';
import { useElderRiskEvents, useRiskEventStats } from '@/entities/risk-event/hooks';
import { usePairedProfiles, useMyPairs } from '@/entities/user/hooks';
import { useMyFriends, usePendingRequests } from '@/entities/friendship/hooks';
import type { AppStackParamList } from '@/core/navigation/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const typeIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
  sms_scam: 'chatbubble',
  phishing_url: 'globe',
  suspicious_content: 'alert-circle',
};

const typeColors: Record<string, string> = {
  sms_scam: '#BA1A1A',
  phishing_url: '#845500',
  suspicious_content: '#845500',
};

const typeBg: Record<string, string> = {
  sms_scam: 'bg-error-container',
  phishing_url: 'bg-tertiary-container',
  suspicious_content: 'bg-tertiary-container',
};

const typeLabels: Record<string, string> = {
  sms_scam: 'SMS lừa đảo',
  phishing_url: 'Link nguy hiểm',
  suspicious_content: 'Nội dung đáng ngờ',
};

const levelLabels: Record<string, string> = {
  safe: 'An toàn',
  low: 'Thấp',
  medium: 'Đáng ngờ',
  high: 'Nguy hiểm',
  critical: 'Rất nguy hiểm',
};

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Vừa xong';
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  return `${days} ngày trước`;
}

// ---------------------------------------------------------------------------
// Stat Card
// ---------------------------------------------------------------------------

const StatCard = React.memo(function StatCard({ label, value, icon, color }: {
  label: string;
  value: number;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}) {
  return (
    <Card variant="filled" className="flex-1 items-center px-2 py-4">
      <View className="mb-2 h-10 w-10 items-center justify-center rounded-full bg-white/50">
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text className="font-lexend-bold text-title-lg text-on-surface">{value}</Text>
      <Text className="mt-1 text-center font-lexend-regular text-label-sm text-on-surface-variant">
        {label}
      </Text>
    </Card>
  );
});

// ---------------------------------------------------------------------------
// Activity Item (tappable)
// ---------------------------------------------------------------------------

const ActivityItem = React.memo(function ActivityItem({
  type,
  content,
  time,
  level,
  onPress,
}: {
  type: string;
  content: string;
  time: string;
  level: RiskLevel;
  onPress: () => void;
}) {
  const icon = typeIcons[type] ?? 'alert-circle';
  const color = typeColors[type] ?? '#44464F';
  const bg = typeBg[type] ?? 'bg-surface-container';

  return (
    <Pressable onPress={onPress} className="flex-row items-center py-3 border-b border-outline-variant last:border-b-0">
      <View className={`mr-3 h-11 w-11 items-center justify-center rounded-full ${bg}`}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <View className="mr-3 flex-1">
        <BodyText numberOfLines={2} className="text-body-sm">{content}</BodyText>
        <View className="mt-1 flex-row items-center">
          <Text className="font-lexend-regular text-label-sm text-outline">{time}</Text>
          <Text className="mx-1.5 text-outline">·</Text>
          <Text className="font-lexend-medium text-label-sm text-outline">
            {typeLabels[type] ?? type}
          </Text>
        </View>
      </View>
      <Badge level={level} />
    </Pressable>
  );
});

// ---------------------------------------------------------------------------
// Guardian Screen
// ---------------------------------------------------------------------------

export function GuardianScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { profile } = useAuth();
  const { data: pairedProfiles, refetch: refetchPaired } = usePairedProfiles();
  const { data: myPairs } = useMyPairs();
  const { data: riskEvents, refetch, isLoading } = useElderRiskEvents();

  const { data: friends } = useMyFriends();
  const { data: pendingRequests } = usePendingRequests();
  const pendingCount = pendingRequests?.length ?? 0;

  const firstPaired = pairedProfiles?.[0];
  const statsUserId = profile?.role === 'caregiver' ? firstPaired?.id : profile?.id;
  const { data: stats } = useRiskEventStats(statsUserId ?? undefined);

  const [isActive, setIsActive] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Pulse animation
  const pulseOpacity = useSharedValue(1);

  React.useEffect(() => {
    if (isActive) {
      pulseOpacity.set(
        withRepeat(
          withSequence(
            withTiming(0.3, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
            withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
          ),
          -1,
          false,
        ),
      );
    } else {
      pulseOpacity.set(withTiming(0.5, { duration: 300 }));
    }
  }, [isActive, pulseOpacity]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.get(),
  }));

  // Toggle button animation
  const toggleScale = useSharedValue(1);
  const toggleAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: toggleScale.get() }],
  }));

  const handleToggle = useCallback(() => {
    toggleScale.set(withSpring(0.95, { damping: 10 }));
    setTimeout(() => toggleScale.set(withSpring(1, { damping: 10 })), 100);
    setIsActive((prev) => !prev);
  }, [toggleScale]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetch(), refetchPaired()]);
    setRefreshing(false);
  }, [refetch, refetchPaired]);

  const recentActivities = useMemo(() => {
    return (riskEvents ?? []).slice(0, 10).map((event: RiskEvent) => ({
      id: event.id,
      type: event.type,
      content: event.content,
      time: formatTimeAgo(event.created_at),
      level: event.risk_level as RiskLevel,
    }));
  }, [riskEvents]);

  const handleActivityPress = useCallback((event: typeof recentActivities[number]) => {
    Alert.alert(
      `${levelLabels[event.level] ?? event.level}`,
      event.content,
      [{ text: 'Đóng' }],
    );
  }, []);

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
        <View className="mb-5 mt-4 flex-row items-center justify-between">
          <HeadlineText>Giám sát</HeadlineText>
          <View className="flex-row gap-2">
            <Pressable
              onPress={() => navigation.navigate('Friends')}
              className="h-11 w-11 items-center justify-center rounded-full bg-surface-container"
            >
              <Ionicons name="people" size={20} color="#44464F" />
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate('QRPairing')}
              className="h-11 w-11 items-center justify-center rounded-full bg-primary-container"
            >
              <Ionicons name="person-add" size={20} color="#0056D2" />
            </Pressable>
          </View>
        </View>

        {/* Status Hero */}
        <Animated.View entering={FadeInDown.duration(500)} className="mb-6 items-center">
          <View className="relative mb-4 items-center justify-center">
            {isActive ? (
              <Animated.View
                style={pulseStyle}
                className="absolute h-36 w-36 rounded-full bg-secondary-light"
              />
            ) : null}
            <Pressable
              onPress={handleToggle}
              className={`h-28 w-28 items-center justify-center rounded-full ${
                isActive ? 'bg-secondary' : 'bg-outline-variant'
              }`}
            >
              <Ionicons
                name={isActive ? 'shield-checkmark' : 'shield-outline'}
                size={48}
                color="#FFFFFF"
              />
            </Pressable>
          </View>
          <TitleText className={isActive ? 'text-secondary' : 'text-on-surface-variant'}>
            {isActive ? 'Đang bảo vệ' : 'Chưa kích hoạt'}
          </TitleText>
          <Pressable onPress={handleToggle}>
            <Text className={`mt-1 font-lexend-medium text-label-md ${isActive ? 'text-error' : 'text-secondary'}`}>
              {isActive ? 'Bấm để tắt' : 'Bấm để bật'}
            </Text>
          </Pressable>
        </Animated.View>

        {/* Stats Row */}
        <Animated.View entering={FadeInDown.delay(100).duration(500)} className="mb-6 flex-row gap-3">
          <StatCard
            label="Đã quét"
            value={stats?.total ?? 0}
            icon="scan-outline"
            color="#0056D2"
          />
          <StatCard
            label="Link kiểm tra"
            value={stats?.byType.phishing_url ?? 0}
            icon="globe-outline"
            color="#845500"
          />
          <StatCard
            label="Đã chặn"
            value={(stats?.byLevel.high ?? 0) + (stats?.byLevel.critical ?? 0)}
            icon="ban-outline"
            color="#BA1A1A"
          />
        </Animated.View>

        {/* Connected Person */}
        <Animated.View entering={FadeInDown.delay(200).duration(500)} className="mb-6">
          {firstPaired ? (
            <Card variant="elevated">
              <LabelText className="mb-3">
                {profile?.role === 'caregiver' ? 'Người được bảo vệ' : 'Người giám hộ'}
              </LabelText>
              {/* List all paired persons */}
              {pairedProfiles?.map((person) => {
                const pair = (myPairs ?? []).find(
                  (p) => p.elder_id === person.id || p.caregiver_id === person.id,
                );
                return (
                  <Pressable
                    key={person.id}
                    onPress={() => navigation.navigate('GuardianDetail', {
                      personId: person.id,
                      pairId: pair?.id ?? '',
                    })}
                    className="flex-row items-center py-3 border-b border-outline-variant last:border-b-0"
                  >
                    <Avatar name={person.name} size="md" uri={person.avatar_url} />
                    <View className="ml-4 flex-1">
                      <TitleText>{person.name}</TitleText>
                      <View className="mt-1 flex-row items-center">
                        <View className="mr-2 h-2.5 w-2.5 rounded-full bg-secondary" />
                        <LabelText className="text-label-sm">
                          {person.role === 'elder' ? 'Người được bảo vệ' : 'Người giám hộ'}
                        </LabelText>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#74777F" />
                  </Pressable>
                );
              })}
            </Card>
          ) : (
            <Pressable onPress={() => navigation.navigate('QRPairing')}>
              <Card variant="outlined" className="items-center py-8">
                <View className="mb-3 h-16 w-16 items-center justify-center rounded-full bg-primary-container">
                  <Ionicons name="person-add" size={28} color="#0056D2" />
                </View>
                <TitleText className="text-primary">Kết nối người thân</TitleText>
                <BodyText className="mt-1 text-center text-on-surface-variant">
                  Thêm người giám hộ hoặc người cần bảo vệ
                </BodyText>
                <View className="mt-4">
                  <Button
                    title="Kết nối ngay"
                    onPress={() => navigation.navigate('QRPairing')}
                    icon={<Ionicons name="qr-code" size={16} color="#FFFFFF" />}
                  />
                </View>
              </Card>
            </Pressable>
          )}
        </Animated.View>

        {/* Friends Section — separate from Guardian */}
        <Animated.View entering={FadeInDown.delay(300).duration(500)} className="mb-6">
          <View className="mb-3 flex-row items-center justify-between">
            <TitleText>Bạn bè</TitleText>
            <Pressable onPress={() => navigation.navigate('Friends')}>
              <Text className="font-lexend-medium text-label-md text-primary">Xem tất cả</Text>
            </Pressable>
          </View>
          <Card variant="elevated">
            {/* Friend stats */}
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <Ionicons name="people" size={20} color="#0056D2" />
                <BodyText className="ml-2 font-lexend-semibold">{(friends as unknown[])?.length ?? 0} bạn bè</BodyText>
              </View>
              {pendingCount > 0 ? (
                <Pressable
                  onPress={() => navigation.navigate('Friends')}
                  className="flex-row items-center rounded-full bg-error-container px-3 py-1"
                >
                  <Ionicons name="mail" size={14} color="#BA1A1A" />
                  <Text className="ml-1 font-lexend-semibold text-label-sm text-error">
                    {pendingCount} lời mời
                  </Text>
                </Pressable>
              ) : null}
            </View>

            {/* Friend avatars preview */}
            {(friends as unknown[])?.length > 0 ? (
              <Pressable
                onPress={() => navigation.navigate('Friends')}
                className="flex-row items-center"
              >
                <View className="flex-row">
                  {(friends as { requester_id: string; requester: { name: string; avatar_url: string | null }; receiver: { name: string; avatar_url: string | null } }[])?.slice(0, 4).map((f, i) => {
                    const friend = f.requester_id === profile?.id ? f.receiver : f.requester;
                    return (
                      <View key={i} style={{ marginLeft: i > 0 ? -8 : 0 }}>
                        <Avatar name={friend?.name ?? ''} size="sm" uri={friend?.avatar_url} />
                      </View>
                    );
                  })}
                </View>
                {(friends as unknown[])?.length > 4 ? (
                  <LabelText className="ml-2">+{(friends as unknown[]).length - 4} người khác</LabelText>
                ) : null}
                <View className="flex-1" />
                <Ionicons name="chevron-forward" size={18} color="#74777F" />
              </Pressable>
            ) : (
              <Pressable
                onPress={() => navigation.navigate('Friends')}
                className="flex-row items-center justify-center py-3"
              >
                <Ionicons name="search" size={18} color="#0056D2" />
                <Text className="ml-2 font-lexend-medium text-label-md text-primary">Tìm và kết bạn</Text>
              </Pressable>
            )}
          </Card>
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View entering={FadeInDown.delay(400).duration(500)} className="mb-6">
          <TitleText className="mb-3">Thao tác nhanh</TitleText>
          <View className="flex-row gap-3">
            <Pressable
              onPress={() => navigation.navigate('MainTabs', { screen: 'Check' })}
              className="flex-1 min-h-[72px] items-center justify-center rounded-2xl bg-primary-container px-3 py-4"
            >
              <Ionicons name="shield-checkmark" size={24} color="#0056D2" />
              <Text className="mt-2 font-lexend-medium text-label-md text-primary text-center">
                Kiểm tra{'\n'}tin nhắn
              </Text>
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate('QRPairing')}
              className="flex-1 min-h-[72px] items-center justify-center rounded-2xl bg-secondary-container px-3 py-4"
            >
              <Ionicons name="heart" size={24} color="#1B6D24" />
              <Text className="mt-2 font-lexend-medium text-label-md text-secondary text-center">
                Kết nối{'\n'}người thân
              </Text>
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate('Friends')}
              className="flex-1 min-h-[72px] items-center justify-center rounded-2xl bg-tertiary-container px-3 py-4"
            >
              <Ionicons name="people" size={24} color="#845500" />
              <Text className="mt-2 font-lexend-medium text-label-md text-tertiary text-center">
                Tìm{'\n'}bạn bè
              </Text>
            </Pressable>
          </View>
        </Animated.View>

        {/* Recent Activity */}
        <Animated.View entering={FadeInDown.delay(400).duration(500)} className="mb-6">
          <View className="mb-3 flex-row items-center justify-between">
            <TitleText>Hoạt động gần đây</TitleText>
            {recentActivities.length > 0 ? (
              <Pressable onPress={() => navigation.navigate('MainTabs', { screen: 'Notifications' })}>
                <Text className="font-lexend-medium text-label-md text-primary">Xem tất cả</Text>
              </Pressable>
            ) : null}
          </View>
          <Card variant="elevated">
            {isLoading ? (
              <View className="items-center py-8">
                <ActivityIndicator size="small" color="#0056D2" />
                <BodyText className="mt-2 text-on-surface-variant">Đang tải...</BodyText>
              </View>
            ) : recentActivities.length > 0 ? (
              recentActivities.map((item) => (
                <ActivityItem
                  key={item.id}
                  type={item.type}
                  content={item.content}
                  time={item.time}
                  level={item.level}
                  onPress={() => handleActivityPress(item)}
                />
              ))
            ) : (
              <View className="items-center py-8">
                <Ionicons name="checkmark-circle" size={40} color="#1B6D24" />
                <TitleText className="mt-3 text-secondary">Mọi thứ an toàn!</TitleText>
                <BodyText className="mt-1 text-center text-on-surface-variant">
                  Chưa phát hiện hoạt động đáng ngờ nào
                </BodyText>
              </View>
            )}
          </Card>
        </Animated.View>
      </ScrollView>
    </SafeScreen>
  );
}
