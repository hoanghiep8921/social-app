import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, Pressable, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
  withSpring,
  withDelay,
  Easing,
  FadeInDown,
  FadeInUp,
  interpolate,
  ZoomIn,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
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

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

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
  sms_scam: 'SMS lua dao',
  phishing_url: 'Link nguy hiem',
  suspicious_content: 'Noi dung dang ngo',
};

const levelLabels: Record<string, string> = {
  safe: 'An toan',
  low: 'Thap',
  medium: 'Dang ngo',
  high: 'Nguy hiem',
  critical: 'Rat nguy hiem',
};

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Vua xong';
  if (minutes < 60) return `${minutes} phut truoc`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} gio truoc`;
  const days = Math.floor(hours / 24);
  return `${days} ngay truoc`;
}

// ---------------------------------------------------------------------------
// Stat Card (animated counter)
// ---------------------------------------------------------------------------

const StatCard = React.memo(function StatCard({ label, value, icon, color, delay = 0 }: {
  label: string;
  value: number;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  delay?: number;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(400).springify()} className="flex-1">
      <Card variant="filled" className="items-center px-2 py-4">
        <View className="mb-2 h-10 w-10 items-center justify-center rounded-full bg-white/50">
          <Ionicons name={icon} size={20} color={color} />
        </View>
        <Text className="font-lexend-bold text-title-lg text-on-surface">{value}</Text>
        <Text className="mt-1 text-center font-lexend-regular text-label-sm text-on-surface-variant">
          {label}
        </Text>
      </Card>
    </Animated.View>
  );
});

// ---------------------------------------------------------------------------
// Activity Item (animated press)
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
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const handlePressIn = () => {
    scale.set(withSpring(0.97, { damping: 15, stiffness: 400 }));
  };
  const handlePressOut = () => {
    scale.set(withSpring(1, { damping: 12, stiffness: 300 }));
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={animatedStyle}
      className="flex-row items-center py-3 border-b border-outline-variant"
    >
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
    </AnimatedPressable>
  );
});

// ---------------------------------------------------------------------------
// Quick Action Card (spring press)
// ---------------------------------------------------------------------------

const QuickActionCard = React.memo(function QuickActionCard({
  icon,
  color,
  label,
  bgClass,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  label: string;
  bgClass: string;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const handlePressIn = () => {
    scale.set(withSpring(0.92, { damping: 12, stiffness: 400 }));
  };
  const handlePressOut = () => {
    scale.set(withSpring(1, { damping: 8, stiffness: 250 }));
  };

  return (
    <AnimatedPressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={animatedStyle}
      className={`flex-1 min-h-[72px] items-center justify-center rounded-2xl px-3 py-4 ${bgClass}`}
    >
      <Ionicons name={icon} size={24} color={color} />
      <Text className={`mt-2 font-lexend-medium text-label-md text-center`} style={{ color }}>
        {label}
      </Text>
    </AnimatedPressable>
  );
});

// ---------------------------------------------------------------------------
// Floating Empty State
// ---------------------------------------------------------------------------

function FloatingEmptyState() {
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.set(
      withRepeat(
        withSequence(
          withTiming(-8, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      ),
    );
  }, [translateY]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.get() }],
  }));

  return (
    <View className="items-center py-8">
      <Animated.View style={floatStyle}>
        <Ionicons name="checkmark-circle" size={48} color="#1B6D24" />
      </Animated.View>
      <TitleText className="mt-4 text-secondary">Moi thu an toan!</TitleText>
      <BodyText className="mt-1 text-center text-on-surface-variant">
        Chua phat hien hoat dong dang ngo nao
      </BodyText>
    </View>
  );
}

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

  // --- Pulse ring animation ---
  const ring1Scale = useSharedValue(1);
  const ring1Opacity = useSharedValue(0);
  const ring2Scale = useSharedValue(1);
  const ring2Opacity = useSharedValue(0);

  useEffect(() => {
    if (isActive) {
      // Ring 1
      ring1Scale.set(
        withRepeat(
          withTiming(1.8, { duration: 2000, easing: Easing.out(Easing.ease) }),
          -1,
          false,
        ),
      );
      ring1Opacity.set(
        withRepeat(
          withSequence(
            withTiming(0.4, { duration: 200 }),
            withTiming(0, { duration: 1800, easing: Easing.out(Easing.ease) }),
          ),
          -1,
          false,
        ),
      );
      // Ring 2 (delayed)
      ring2Scale.set(
        withDelay(800,
          withRepeat(
            withTiming(1.8, { duration: 2000, easing: Easing.out(Easing.ease) }),
            -1,
            false,
          ),
        ),
      );
      ring2Opacity.set(
        withDelay(800,
          withRepeat(
            withSequence(
              withTiming(0.3, { duration: 200 }),
              withTiming(0, { duration: 1800, easing: Easing.out(Easing.ease) }),
            ),
            -1,
            false,
          ),
        ),
      );
    } else {
      ring1Scale.set(withTiming(1, { duration: 300 }));
      ring1Opacity.set(withTiming(0, { duration: 300 }));
      ring2Scale.set(withTiming(1, { duration: 300 }));
      ring2Opacity.set(withTiming(0, { duration: 300 }));
    }
  }, [isActive, ring1Scale, ring1Opacity, ring2Scale, ring2Opacity]);

  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring1Scale.get() }],
    opacity: ring1Opacity.get(),
  }));

  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.get() }],
    opacity: ring2Opacity.get(),
  }));

  // Toggle button animation
  const toggleScale = useSharedValue(1);
  const toggleAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: toggleScale.get() }],
  }));

  const handleToggle = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleScale.set(withSpring(0.9, { damping: 8, stiffness: 400 }));
    setTimeout(() => toggleScale.set(withSpring(1, { damping: 6, stiffness: 200 })), 120);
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
      [{ text: 'Dong' }],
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
        <Animated.View
          entering={FadeInDown.duration(400)}
          className="mb-5 mt-4 flex-row items-center justify-between"
        >
          <HeadlineText>Giam sat</HeadlineText>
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
        </Animated.View>

        {/* Status Hero with Ring Ripple */}
        <Animated.View entering={ZoomIn.duration(500).springify()} className="mb-6 items-center">
          <View className="relative mb-4 items-center justify-center" style={{ width: 160, height: 160 }}>
            {/* Ripple rings */}
            <Animated.View
              style={[ring1Style, { position: 'absolute', width: 112, height: 112, borderRadius: 56, borderWidth: 3, borderColor: '#1B6D24' }]}
            />
            <Animated.View
              style={[ring2Style, { position: 'absolute', width: 112, height: 112, borderRadius: 56, borderWidth: 2, borderColor: '#1B6D24' }]}
            />
            {/* Main button */}
            <AnimatedPressable
              onPress={handleToggle}
              style={toggleAnimStyle}
              className={`h-28 w-28 items-center justify-center rounded-full ${
                isActive ? 'bg-secondary' : 'bg-outline-variant'
              }`}
            >
              <Ionicons
                name={isActive ? 'shield-checkmark' : 'shield-outline'}
                size={48}
                color="#FFFFFF"
              />
            </AnimatedPressable>
          </View>
          <TitleText className={isActive ? 'text-secondary' : 'text-on-surface-variant'}>
            {isActive ? 'Dang bao ve' : 'Chua kich hoat'}
          </TitleText>
          <Pressable onPress={handleToggle}>
            <Text className={`mt-1 font-lexend-medium text-label-md ${isActive ? 'text-error' : 'text-secondary'}`}>
              {isActive ? 'Bam de tat' : 'Bam de bat'}
            </Text>
          </Pressable>
        </Animated.View>

        {/* Stats Row */}
        <View className="mb-6 flex-row gap-3">
          <StatCard
            label="Da quet"
            value={stats?.total ?? 0}
            icon="scan-outline"
            color="#0056D2"
            delay={100}
          />
          <StatCard
            label="Link kiem tra"
            value={stats?.byType.phishing_url ?? 0}
            icon="globe-outline"
            color="#845500"
            delay={200}
          />
          <StatCard
            label="Da chan"
            value={(stats?.byLevel.high ?? 0) + (stats?.byLevel.critical ?? 0)}
            icon="ban-outline"
            color="#BA1A1A"
            delay={300}
          />
        </View>

        {/* Connected Person */}
        <Animated.View entering={FadeInDown.delay(250).duration(400).springify()} className="mb-6">
          {firstPaired ? (
            <Card variant="elevated">
              <LabelText className="mb-3">
                {profile?.role === 'caregiver' ? 'Nguoi duoc bao ve' : 'Nguoi giam ho'}
              </LabelText>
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
                    className="flex-row items-center py-3 border-b border-outline-variant"
                  >
                    <Avatar name={person.name} size="md" uri={person.avatar_url} />
                    <View className="ml-4 flex-1">
                      <TitleText>{person.name}</TitleText>
                      <View className="mt-1 flex-row items-center">
                        <View className="mr-2 h-2.5 w-2.5 rounded-full bg-secondary" />
                        <LabelText className="text-label-sm">
                          {person.role === 'elder' ? 'Nguoi duoc bao ve' : 'Nguoi giam ho'}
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
                <Animated.View
                  entering={ZoomIn.delay(300).duration(400).springify()}
                  className="mb-3 h-16 w-16 items-center justify-center rounded-full bg-primary-container"
                >
                  <Ionicons name="person-add" size={28} color="#0056D2" />
                </Animated.View>
                <TitleText className="text-primary">Ket noi nguoi than</TitleText>
                <BodyText className="mt-1 text-center text-on-surface-variant">
                  Them nguoi giam ho hoac nguoi can bao ve
                </BodyText>
                <View className="mt-4">
                  <Button
                    title="Ket noi ngay"
                    onPress={() => navigation.navigate('QRPairing')}
                    icon={<Ionicons name="qr-code" size={16} color="#FFFFFF" />}
                  />
                </View>
              </Card>
            </Pressable>
          )}
        </Animated.View>

        {/* Friends Section */}
        <Animated.View entering={FadeInDown.delay(350).duration(400).springify()} className="mb-6">
          <View className="mb-3 flex-row items-center justify-between">
            <TitleText>Ban be</TitleText>
            <Pressable onPress={() => navigation.navigate('Friends')}>
              <Text className="font-lexend-medium text-label-md text-primary">Xem tat ca</Text>
            </Pressable>
          </View>
          <Card variant="elevated">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <Ionicons name="people" size={20} color="#0056D2" />
                <BodyText className="ml-2 font-lexend-semibold">{(friends as unknown[])?.length ?? 0} ban be</BodyText>
              </View>
              {pendingCount > 0 ? (
                <Pressable
                  onPress={() => navigation.navigate('Friends')}
                  className="flex-row items-center rounded-full bg-error-container px-3 py-1"
                >
                  <Ionicons name="mail" size={14} color="#BA1A1A" />
                  <Text className="ml-1 font-lexend-semibold text-label-sm text-error">
                    {pendingCount} loi moi
                  </Text>
                </Pressable>
              ) : null}
            </View>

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
                  <LabelText className="ml-2">+{(friends as unknown[]).length - 4} nguoi khac</LabelText>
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
                <Text className="ml-2 font-lexend-medium text-label-md text-primary">Tim va ket ban</Text>
              </Pressable>
            )}
          </Card>
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View entering={FadeInDown.delay(450).duration(400).springify()} className="mb-6">
          <TitleText className="mb-3">Thao tac nhanh</TitleText>
          <View className="flex-row gap-3">
            <QuickActionCard
              icon="shield-checkmark"
              color="#0056D2"
              label={`Kiem tra\ntin nhan`}
              bgClass="bg-primary-container"
              onPress={() => navigation.navigate('MainTabs', { screen: 'Check' })}
            />
            <QuickActionCard
              icon="heart"
              color="#1B6D24"
              label={`Ket noi\nnguoi than`}
              bgClass="bg-secondary-container"
              onPress={() => navigation.navigate('QRPairing')}
            />
            <QuickActionCard
              icon="people"
              color="#845500"
              label={`Tim\nban be`}
              bgClass="bg-tertiary-container"
              onPress={() => navigation.navigate('Friends')}
            />
          </View>
        </Animated.View>

        {/* Recent Activity */}
        <Animated.View entering={FadeInUp.delay(500).duration(400)} className="mb-6">
          <View className="mb-3 flex-row items-center justify-between">
            <TitleText>Hoat dong gan day</TitleText>
            {recentActivities.length > 0 ? (
              <Pressable onPress={() => navigation.navigate('MainTabs', { screen: 'Notifications' })}>
                <Text className="font-lexend-medium text-label-md text-primary">Xem tat ca</Text>
              </Pressable>
            ) : null}
          </View>
          <Card variant="elevated">
            {isLoading ? (
              <View className="items-center py-8">
                <ActivityIndicator size="small" color="#0056D2" />
                <BodyText className="mt-2 text-on-surface-variant">Dang tai...</BodyText>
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
              <FloatingEmptyState />
            )}
          </Card>
        </Animated.View>
      </ScrollView>
    </SafeScreen>
  );
}
