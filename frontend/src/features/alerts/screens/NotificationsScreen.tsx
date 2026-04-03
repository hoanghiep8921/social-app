import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
  FadeIn,
  FadeInDown,
} from 'react-native-reanimated';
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

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// ---------- Types ----------

type FilterTab = 'all' | 'unread' | 'important';

interface MockNotification {
  id: string;
  elderName: string;
  type: RiskEventType;
  summary: string;
  riskLevel: RiskLevel;
  timeAgo: string;
  unread: boolean;
}

// ---------- Mock data ----------

const MOCK_NOTIFICATIONS: MockNotification[] = [
  {
    id: '1',
    elderName: 'Ba Nguyen Thi Lan',
    type: 'sms_scam',
    summary: 'Phat hien SMS lua dao tu so 0912xxx',
    riskLevel: 'high',
    timeAgo: '5 phut truoc',
    unread: true,
  },
  {
    id: '2',
    elderName: 'Ong Tran Van Duc',
    type: 'phishing_url',
    summary: 'Lien ket nguy hiem trong tin nhan Zalo',
    riskLevel: 'critical',
    timeAgo: '15 phut truoc',
    unread: true,
  },
  {
    id: '3',
    elderName: 'Ba Nguyen Thi Lan',
    type: 'suspicious_content',
    summary: 'Noi dung dang ngo tu so 0987xxx',
    riskLevel: 'medium',
    timeAgo: '1 gio truoc',
    unread: false,
  },
  {
    id: '4',
    elderName: 'Ong Tran Van Duc',
    type: 'sms_scam',
    summary: 'SMS an toan tu ngan hang BIDV',
    riskLevel: 'safe',
    timeAgo: '2 gio truoc',
    unread: false,
  },
  {
    id: '5',
    elderName: 'Ba Nguyen Thi Lan',
    type: 'phishing_url',
    summary: 'URL gia mao trang dang nhap ngan hang',
    riskLevel: 'high',
    timeAgo: '3 gio truoc',
    unread: true,
  },
  {
    id: '6',
    elderName: 'Ong Tran Van Duc',
    type: 'suspicious_content',
    summary: 'Tin nhan yeu cau chuyen tien gap',
    riskLevel: 'medium',
    timeAgo: '5 gio truoc',
    unread: false,
  },
  {
    id: '7',
    elderName: 'Ba Nguyen Thi Lan',
    type: 'sms_scam',
    summary: 'SMS trung thuong gia mao Viettel',
    riskLevel: 'high',
    timeAgo: '1 ngay truoc',
    unread: false,
  },
  {
    id: '8',
    elderName: 'Ong Tran Van Duc',
    type: 'phishing_url',
    summary: 'Lien ket gia mao cap nhat ung dung',
    riskLevel: 'low',
    timeAgo: '2 ngay truoc',
    unread: false,
  },
];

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

const NotificationCard = React.memo(function NotificationCard({
  notification,
}: {
  notification: MockNotification;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const handlePressIn = () => {
    scale.set(withTiming(0.97, { duration: 100 }));
  };

  const handlePressOut = () => {
    scale.set(withTiming(1, { duration: 150 }));
  };

  const iconConfig = typeIconConfig[notification.type];

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={animatedStyle}
      className="mb-3"
    >
      <Card variant={notification.unread ? 'filled' : 'elevated'} className="flex-row items-start p-4">
        {/* Left icon */}
        <View
          className={`mr-3 h-12 w-12 items-center justify-center rounded-full ${iconConfig.bg}`}
        >
          <Ionicons name={iconConfig.name} size={22} color={iconConfig.color} />
        </View>

        {/* Center content */}
        <View className="flex-1 mr-3">
          <BodyText className="font-lexend-semibold">{notification.elderName}</BodyText>
          <LabelText className="mt-0.5">{notification.summary}</LabelText>
          <LabelText className="mt-0.5 text-outline">{notification.timeAgo}</LabelText>
        </View>

        {/* Right badge + unread dot */}
        <View className="items-end">
          <Badge level={notification.riskLevel} />
          {notification.unread ? (
            <View className="mt-2 h-3 w-3 rounded-full bg-primary" />
          ) : null}
        </View>
      </Card>
    </AnimatedPressable>
  );
});

// ---------- Main screen ----------

export function NotificationsScreen() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [toggles, setToggles] = useState({
    sms: true,
    url: true,
    content: true,
    weekly: true,
  });

  const unreadCount = notifications.filter((n) => n.unread).length;

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === 'unread') return n.unread;
    if (activeFilter === 'important')
      return n.riskLevel === 'high' || n.riskLevel === 'critical';
    return true;
  });

  const handleMarkAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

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
            <TitleText className="text-headline-sm">Thong bao</TitleText>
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
          {filteredNotifications.map((notification, index) => (
            <Animated.View key={notification.id} entering={FadeInDown.delay(index * 50).duration(300)}>
              <NotificationCard notification={notification} />
            </Animated.View>
          ))}

          {filteredNotifications.length === 0 ? (
            <View className="items-center py-12">
              <Ionicons name="checkmark-circle-outline" size={48} color="#1B6D24" />
              <BodyText className="mt-4 text-on-surface-variant">
                Khong co thong bao nao
              </BodyText>
            </View>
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
