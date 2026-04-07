import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, TextInput, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  SafeScreen,
  TitleText,
  BodyText,
  LabelText,
  Avatar,
  Card,
} from '@/shared/ui';
import { useAuth } from '@/core/providers/AuthProvider';
import { usePairedProfiles } from '@/entities/user/hooks';
import { useRiskEventStats } from '@/entities/risk-event/hooks';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// ---------- Types ----------

interface ChatMessage {
  id: string;
  sender: 'elder' | 'caregiver';
  text: string;
  time: string;
}

interface WeeklyStat {
  label: string;
  value: number;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
  bg: string;
}

// ---------- Chat bubble ----------

const ChatBubble = React.memo(function ChatBubble({
  message,
}: {
  message: ChatMessage;
}) {
  const isElder = message.sender === 'elder';

  return (
    <View
      className={`mb-3 max-w-[80%] ${isElder ? 'self-start' : 'self-end'}`}
    >
      <View
        className={`rounded-2xl px-4 py-3 ${
          isElder
            ? 'rounded-tl-sm bg-surface-container-low'
            : 'rounded-tr-sm bg-primary'
        }`}
      >
        <Text
          className={`font-lexend-regular text-body-md ${
            isElder ? 'text-on-surface' : 'text-white'
          }`}
        >
          {message.text}
        </Text>
      </View>
      <LabelText
        className={`mt-1 text-label-sm text-outline ${
          isElder ? 'text-left' : 'text-right'
        }`}
      >
        {message.time}
      </LabelText>
    </View>
  );
});

// ---------- Quick reply pill ----------

function QuickReplyPill({ text, onPress }: { text: string; onPress: () => void }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => scale.set(withTiming(0.95, { duration: 100 }))}
      onPressOut={() => scale.set(withTiming(1, { duration: 150 }))}
      style={animatedStyle}
      className="mr-2 min-h-[40px] items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2"
    >
      <Text className="font-lexend-medium text-label-lg text-primary">{text}</Text>
    </AnimatedPressable>
  );
}

// ---------- Stat card ----------

function StatCard({ stat }: { stat: WeeklyStat }) {
  return (
    <View className="w-[48%] mb-3">
      <Card variant="filled" className="items-center p-4">
        <View
          className={`mb-2 h-10 w-10 items-center justify-center rounded-full ${stat.bg}`}
        >
          <Ionicons name={stat.icon} size={20} color={stat.color} />
        </View>
        <Text className="font-lexend-bold text-title-lg text-on-surface">
          {stat.value}
        </Text>
        <LabelText className="mt-1 text-center text-label-sm">{stat.label}</LabelText>
      </Card>
    </View>
  );
}

// ---------- Default messages ----------

const DEFAULT_MESSAGES: ChatMessage[] = [
  {
    id: '1',
    sender: 'elder',
    text: 'Con oi, co tin nhan la gui den dien thoai me',
    time: '14:20',
  },
  {
    id: '2',
    sender: 'caregiver',
    text: 'Me dung bam vao link do nhe, con se kiem tra ngay',
    time: '14:21',
  },
];

const QUICK_REPLIES = [
  'Me khoe khong?',
  'Con se kiem tra ngay',
  'Dung lo, an toan roi a',
];

// ---------- Main screen ----------

export function ChatScreen() {
  const { profile } = useAuth();
  const { data: pairedProfiles } = usePairedProfiles();
  const pairedPerson = pairedProfiles?.[0] ?? null;

  // Get stats for the first paired elder (or self if elder)
  const statsUserId = profile?.role === 'caregiver' ? pairedPerson?.id : profile?.id;
  const { data: stats } = useRiskEventStats(statsUserId ?? undefined);

  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState(DEFAULT_MESSAGES);
  const scrollRef = useRef<ScrollView>(null);

  const handleSend = () => {
    if (inputText.trim().length === 0) return;
    const newMessage: ChatMessage = {
      id: String(Date.now()),
      sender: profile?.role === 'elder' ? 'elder' : 'caregiver',
      text: inputText.trim(),
      time: new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setMessages((prev) => [...prev, newMessage]);
    setInputText('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleQuickReply = (text: string) => {
    setInputText(text);
  };

  const weeklyStats: WeeklyStat[] = useMemo(() => [
    { label: 'Tong canh bao', value: stats?.total ?? 0, icon: 'alert-circle', color: '#0056D2', bg: 'bg-primary-container' },
    { label: 'SMS lua dao', value: stats?.byType.sms_scam ?? 0, icon: 'mail', color: '#BA1A1A', bg: 'bg-error-container' },
    { label: 'URL nguy hiem', value: stats?.byType.phishing_url ?? 0, icon: 'globe', color: '#845500', bg: 'bg-tertiary-container' },
    { label: 'Noi dung dang ngo', value: stats?.byType.suspicious_content ?? 0, icon: 'alert-circle', color: '#845500', bg: 'bg-tertiary-container' },
  ], [stats]);

  const riskBars = useMemo(() => {
    const high = (stats?.byLevel.high ?? 0) + (stats?.byLevel.critical ?? 0);
    const medium = stats?.byLevel.medium ?? 0;
    const low = (stats?.byLevel.low ?? 0) + (stats?.byLevel.safe ?? 0);
    const max = Math.max(high + medium + low, 1);
    return [
      { label: 'Cao', value: high, color: 'bg-error', textColor: 'text-error', max },
      { label: 'Trung binh', value: medium, color: 'bg-tertiary', textColor: 'text-tertiary', max },
      { label: 'Thap', value: low, color: 'bg-primary', textColor: 'text-primary', max },
    ];
  }, [stats]);

  const displayName = pairedPerson?.name ?? 'Nguoi than';

  return (
    <SafeScreen>
      <ScrollView
        ref={scrollRef}
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1"
        showsVerticalScrollIndicator={false}
      >
        {/* Chat Header */}
        <Animated.View
          entering={FadeIn.duration(300)}
          className="flex-row items-center border-b border-outline-variant px-5 pb-4 pt-4"
        >
          <Avatar name={displayName} size="md" />
          <View className="ml-3 flex-1">
            <TitleText>{displayName}</TitleText>
            <View className="flex-row items-center mt-0.5">
              <View className="mr-1.5 h-2.5 w-2.5 rounded-full bg-secondary" />
              <LabelText className="text-secondary text-label-sm">Dang hoat dong</LabelText>
            </View>
          </View>
          <Pressable
            className="h-12 w-12 items-center justify-center rounded-full bg-primary-container"
          >
            <Ionicons name="call" size={22} color="#0056D2" />
          </Pressable>
        </Animated.View>

        {/* Messages */}
        <View className="px-5 pt-4">
          {messages.map((message, index) => (
            <Animated.View
              key={message.id}
              entering={FadeInDown.delay(index * 60).duration(300)}
            >
              <ChatBubble message={message} />
            </Animated.View>
          ))}
        </View>

        {/* Quick Replies */}
        <Animated.View entering={FadeInUp.delay(300).duration(300)} className="px-5 pt-2 pb-4">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: 16 }}
          >
            {QUICK_REPLIES.map((reply) => (
              <QuickReplyPill
                key={reply}
                text={reply}
                onPress={() => handleQuickReply(reply)}
              />
            ))}
          </ScrollView>
        </Animated.View>

        {/* Input Bar */}
        <View className="flex-row items-end border-t border-outline-variant px-4 py-3">
          <Pressable className="mr-2 h-12 w-12 items-center justify-center rounded-full bg-surface-container">
            <Ionicons name="image" size={22} color="#44464F" />
          </Pressable>
          <View className="flex-1 min-h-[48px] justify-center rounded-2xl bg-surface-container-low px-4">
            <TextInput
              value={inputText}
              onChangeText={setInputText}
              placeholder="Nhap tin nhan..."
              placeholderTextColor="#74777F"
              className="font-lexend-regular text-body-md text-on-surface py-3"
              multiline
              onSubmitEditing={handleSend}
            />
          </View>
          <Pressable
            onPress={handleSend}
            className="ml-2 h-12 w-12 items-center justify-center rounded-full bg-primary"
          >
            <Ionicons name="send" size={20} color="#FFFFFF" />
          </Pressable>
        </View>

        {/* Divider */}
        <View className="mx-5 my-6 h-px bg-outline-variant" />

        {/* Weekly Summary Section */}
        <Animated.View entering={FadeInDown.delay(400).duration(400)} className="px-5 pb-8">
          <TitleText className="mb-1">Bao cao tuan</TitleText>
          <LabelText className="mb-4">7 ngay gan nhat</LabelText>

          {/* Stats grid 2x2 */}
          <View className="flex-row flex-wrap justify-between">
            {weeklyStats.map((stat) => (
              <StatCard key={stat.label} stat={stat} />
            ))}
          </View>

          {/* Risk level breakdown */}
          <Card variant="outlined" className="mt-3 p-4">
            <LabelText className="mb-3">Muc do rui ro</LabelText>
            {riskBars.map((bar) => (
              <View key={bar.label} className="mb-2 flex-row items-center">
                <Text className={`w-24 font-lexend-medium text-label-lg ${bar.textColor}`}>
                  {bar.label}
                </Text>
                <View className="flex-1 h-6 rounded-full bg-surface-container-high overflow-hidden mr-3">
                  <View
                    className={`h-full rounded-full ${bar.color}`}
                    style={{ width: `${(bar.value / bar.max) * 100}%` }}
                  />
                </View>
                <Text className="font-lexend-semibold text-label-lg text-on-surface w-6 text-right">
                  {bar.value}
                </Text>
              </View>
            ))}
          </Card>
        </Animated.View>
      </ScrollView>
    </SafeScreen>
  );
}
