import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View, Text, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
  withRepeat,
  withSequence,
  FadeIn,
  FadeInDown,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  SafeScreen,
  TitleText,
  BodyText,
  LabelText,
  Badge,
  Card,
  Button,
} from '@/shared/ui';
import type { RiskEventType, RiskLevel } from '@/shared/types';
import { useAlerts, useAcknowledgeAlert } from '@/entities/alert/hooks';
import { useTextToSpeech } from '@/shared/hooks/useTextToSpeech';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// ---------- Types ----------

type FilterTab = 'all' | 'unread' | 'important';

interface AlertWithRelations {
  id: string;
  status: string;
  created_at: string;
  risk_events: {
    type: RiskEventType;
    content: string;
    risk_level: RiskLevel;
  } | null;
  elder: {
    name: string;
  } | null;
}

// ---------- Constants ----------

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'Tat ca' },
  { key: 'unread', label: 'Chua doc' },
  { key: 'important', label: 'Quan trong' },
];

const typeIconConfig: Record<
  RiskEventType,
  { name: React.ComponentProps<typeof Ionicons>['name']; color: string; bg: string }
> = {
  sms_scam: { name: 'mail', color: '#BA1A1A', bg: 'bg-error-container' },
  phishing_url: { name: 'globe', color: '#845500', bg: 'bg-tertiary-container' },
  suspicious_content: { name: 'alert-circle', color: '#845500', bg: 'bg-tertiary-container' },
};

// ---------- Helpers ----------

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

// ---------- Toggle component ----------

interface ToggleRowProps {
  label: string;
  value: boolean;
  onToggle: () => void;
}

function ToggleRow({ label, value, onToggle }: ToggleRowProps) {
  const translateX = useSharedValue(value ? 20 : 0);
  const bgOpacity = useSharedValue(value ? 1 : 0);

  const circleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.get() }],
  }));

  const trackActiveStyle = useAnimatedStyle(() => ({
    opacity: bgOpacity.get(),
  }));

  const handleToggle = () => {
    const next = !value;
    translateX.set(withSpring(next ? 20 : 0, { damping: 15, stiffness: 200 }));
    bgOpacity.set(withTiming(next ? 1 : 0, { duration: 200 }));
    onToggle();
  };

  return (
    <Pressable
      onPress={handleToggle}
      className="min-h-[48px] flex-row items-center justify-between py-3"
    >
      <BodyText>{label}</BodyText>
      <View className="h-8 w-[52px] justify-center rounded-full bg-surface-container-high p-[2px]">
        <Animated.View
          style={trackActiveStyle}
          className="absolute bottom-0 left-0 right-0 top-0 rounded-full bg-primary"
        />
        <Animated.View
          style={circleStyle}
          className="h-7 w-7 rounded-full bg-white shadow-sm"
        />
      </View>
    </Pressable>
  );
}

// ---------- Notification card ----------

interface NotificationCardProps {
  alert: AlertWithRelations;
  onAcknowledge: (id: string) => void;
  onSpeak: (text: string) => void;
  isSpeaking: boolean;
}

const NotificationCard = React.memo(function NotificationCard({
  alert,
  onAcknowledge,
  onSpeak,
  isSpeaking,
}: NotificationCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const handlePressIn = () => {
    scale.set(withSpring(0.96, { damping: 15, stiffness: 400 }));
  };

  const handlePressOut = () => {
    scale.set(withSpring(1, { damping: 12, stiffness: 300 }));
  };

  const riskEvent = alert.risk_events;
  const type = riskEvent?.type ?? 'sms_scam';
  const riskLevel = (riskEvent?.risk_level ?? 'low') as RiskLevel;
  const elderName = alert.elder?.name ?? 'Nguoi than';
  const summary = riskEvent?.content
    ? riskEvent.content.slice(0, 60) + (riskEvent.content.length > 60 ? '...' : '')
    : 'Khong co noi dung';
  const isUnread = alert.status !== 'acknowledged';
  const iconConfig = typeIconConfig[type];

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onLongPress={() => {
        if (isUnread) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          onAcknowledge(alert.id);
        }
      }}
      style={animatedStyle}
      className="mb-3"
    >
      <Card variant={isUnread ? 'filled' : 'elevated'} className="p-4">
        <View className="flex-row items-start">
          <View
            className={`mr-3 h-12 w-12 items-center justify-center rounded-full ${iconConfig.bg}`}
          >
            <Ionicons name={iconConfig.name} size={22} color={iconConfig.color} />
          </View>
          <View className="flex-1 mr-3">
            <BodyText className="font-lexend-semibold">{elderName}</BodyText>
            <LabelText className="mt-0.5">{summary}</LabelText>
            <LabelText className="mt-0.5 text-outline">{formatTimeAgo(alert.created_at)}</LabelText>
          </View>
          <View className="items-end">
            <Badge level={riskLevel} />
            {isUnread ? (
              <View className="mt-2 h-3 w-3 rounded-full bg-primary" />
            ) : null}
          </View>
        </View>
        {/* Speak button */}
        <Pressable
          onPress={() => {
            const typeLabel = type === 'sms_scam' ? 'tin nhắn lừa đảo' : type === 'phishing_url' ? 'liên kết nguy hiểm' : 'nội dung đáng ngờ';
            const levelLabel = riskLevel === 'critical' ? 'rất nguy hiểm' : riskLevel === 'high' ? 'nguy hiểm' : riskLevel === 'medium' ? 'đáng ngờ' : 'an toàn';
            const fullContent = riskEvent?.content ?? summary;
            const speechText = `Cảnh báo từ ${elderName}. Phát hiện ${typeLabel}, mức độ ${levelLabel}. Nội dung: ${fullContent}`;
            onSpeak(speechText);
          }}
          className="mt-3 min-h-[40px] flex-row items-center justify-center rounded-xl bg-surface-container"
        >
          <Ionicons
            name={isSpeaking ? 'stop-circle' : 'volume-high'}
            size={18}
            color="#0056D2"
          />
          <Text className="ml-2 font-lexend-medium text-label-md text-primary">
            {isSpeaking ? 'Dừng đọc' : 'Đọc cảnh báo'}
          </Text>
        </Pressable>
      </Card>
    </AnimatedPressable>
  );
});

// ---------- Animated empty state ----------

function NotificationsEmptyState({ isLoading }: { isLoading: boolean }) {
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.set(
      withRepeat(
        withSequence(
          withTiming(-6, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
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
    <View className="items-center py-12">
      <Animated.View style={floatStyle}>
        <Ionicons name="checkmark-circle-outline" size={48} color="#1B6D24" />
      </Animated.View>
      <BodyText className="mt-4 text-on-surface-variant">
        {isLoading ? 'Dang tai...' : 'Khong co thong bao nao'}
      </BodyText>
    </View>
  );
}

// ---------- Main screen ----------

export function NotificationsScreen() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const { data: alerts, isLoading, refetch } = useAlerts();
  const acknowledgeMutation = useAcknowledgeAlert();
  const { toggle: toggleSpeech, isSpeaking } = useTextToSpeech();
  const [toggles, setToggles] = useState({
    sms: true,
    url: true,
    content: true,
    weekly: true,
  });

  const alertList = (alerts ?? []) as AlertWithRelations[];

  const unreadCount = useMemo(
    () => alertList.filter((a) => a.status !== 'acknowledged').length,
    [alertList],
  );

  const filteredAlerts = useMemo(() => {
    return alertList.filter((a) => {
      if (activeFilter === 'unread') return a.status !== 'acknowledged';
      if (activeFilter === 'important') {
        const level = a.risk_events?.risk_level;
        return level === 'high' || level === 'critical';
      }
      return true;
    });
  }, [alertList, activeFilter]);

  const handleAcknowledge = useCallback(
    (alertId: string) => {
      acknowledgeMutation.mutate(alertId);
    },
    [acknowledgeMutation],
  );

  const handleMarkAllRead = useCallback(() => {
    const unread = alertList.filter((a) => a.status !== 'acknowledged');
    for (const a of unread) {
      acknowledgeMutation.mutate(a.id);
    }
  }, [alertList, acknowledgeMutation]);

  const handleToggle = useCallback((key: keyof typeof toggles) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  return (
    <SafeScreen>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeIn.duration(300)} className="flex-row items-center justify-between px-5 pb-4 pt-4">
          <View className="flex-row items-center">
            <TitleText className="text-headline-sm">Thông báo</TitleText>
            <View className="ml-3">
              <Ionicons name="notifications" size={24} color="#0056D2" />
            </View>
            {unreadCount > 0 ? (
              <View className="ml-2 rounded-full bg-error px-2.5 py-0.5">
                <Text className="font-lexend-semibold text-label-sm text-white">
                  {unreadCount}
                </Text>
              </View>
            ) : null}
          </View>
          {/* Read aloud button */}
          <Pressable
            onPress={() => {
              if (isSpeaking) {
                toggleSpeech('');
                return;
              }
              const unread = alertList.filter((a) => a.status !== 'acknowledged');
              if (unread.length === 0) {
                toggleSpeech('Không có cảnh báo mới');
                return;
              }
              const texts = unread.slice(0, 5).map((a) => {
                const name = a.elder?.name ?? 'Người thân';
                const content = a.risk_events?.content ?? '';
                return `Cảnh báo từ ${name}: ${content.slice(0, 80)}`;
              });
              toggleSpeech(`Bạn có ${unread.length} cảnh báo chưa đọc. ${texts.join('. ')}`);
            }}
            className="h-10 w-10 items-center justify-center rounded-full bg-primary-container"
          >
            <Ionicons name={isSpeaking ? 'stop' : 'volume-high'} size={18} color="#0056D2" />
          </Pressable>
        </Animated.View>

        {/* Filter tabs */}
        <View className="flex-row px-5 pb-4">
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveFilter(tab.key)}
                className={`mr-2 min-h-[40px] items-center justify-center rounded-full px-5 py-2 ${
                  isActive ? 'bg-primary' : 'bg-surface-container'
                }`}
              >
                <Text
                  className={`font-lexend-medium text-label-lg ${
                    isActive ? 'text-white' : 'text-on-surface-variant'
                  }`}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Notification list */}
        <View className="px-5">
          {filteredAlerts.map((alert, index) => (
            <Animated.View key={alert.id} entering={FadeInDown.delay(index * 50).duration(300)}>
              <NotificationCard
                alert={alert}
                onAcknowledge={handleAcknowledge}
                onSpeak={toggleSpeech}
                isSpeaking={isSpeaking}
              />
            </Animated.View>
          ))}

          {filteredAlerts.length === 0 ? (
            <NotificationsEmptyState isLoading={isLoading} />
          ) : null}
        </View>

        {/* Mark all read button */}
        {unreadCount > 0 ? (
          <View className="px-5 pb-4 pt-2">
            <Button
              title="Danh dau tat ca da doc"
              onPress={handleMarkAllRead}
              variant="outline"
            />
          </View>
        ) : null}

        {/* Notification preferences */}
        <View className="mt-4 px-5 pb-8">
          <TitleText className="mb-4">Cai dat thong bao</TitleText>
          <Card variant="outlined" className="px-5 py-2">
            <ToggleRow
              label="SMS lua dao"
              value={toggles.sms}
              onToggle={() => handleToggle('sms')}
            />
            <View className="h-px bg-outline-variant" />
            <ToggleRow
              label="Lien ket nguy hiem"
              value={toggles.url}
              onToggle={() => handleToggle('url')}
            />
            <View className="h-px bg-outline-variant" />
            <ToggleRow
              label="Noi dung dang ngo"
              value={toggles.content}
              onToggle={() => handleToggle('content')}
            />
            <View className="h-px bg-outline-variant" />
            <ToggleRow
              label="Bao cao tuan"
              value={toggles.weekly}
              onToggle={() => handleToggle('weekly')}
            />
          </Card>
        </View>
      </ScrollView>
    </SafeScreen>
  );
}
