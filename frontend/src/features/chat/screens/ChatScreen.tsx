import React, { useRef, useState } from 'react';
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
  Button,
} from '@/shared/ui';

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

// ---------- Mock data ----------

const MOCK_MESSAGES: ChatMessage[] = [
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
  {
    id: '3',
    sender: 'elder',
    text: 'U, me khong bam dau con',
    time: '14:22',
  },
  {
    id: '4',
    sender: 'caregiver',
    text: 'Tin nhan do la lua dao, con da chan roi a',
    time: '14:25',
  },
  {
    id: '5',
    sender: 'elder',
    text: 'Cam on con nhe',
    time: '14:26',
  },
];

const QUICK_REPLIES = [
  'Me khoe khong?',
  'Con se kiem tra ngay',
  'Dung lo, an toan roi a',
];

const WEEKLY_STATS: WeeklyStat[] = [
  { label: 'Tong canh bao', value: 12, icon: 'alert-circle', color: '#0056D2', bg: 'bg-primary-container' },
  { label: 'SMS lua dao', value: 5, icon: 'mail', color: '#BA1A1A', bg: 'bg-error-container' },
  { label: 'URL nguy hiem', value: 4, icon: 'globe', color: '#845500', bg: 'bg-tertiary-container' },
  { label: 'Noi dung dang ngo', value: 3, icon: 'alert-circle', color: '#845500', bg: 'bg-tertiary-container' },
];

const RISK_BARS = [
  { label: 'Cao', value: 2, color: 'bg-error', textColor: 'text-error' },
  { label: 'Trung binh', value: 5, color: 'bg-tertiary', textColor: 'text-tertiary' },
  { label: 'Thap', value: 5, color: 'bg-primary', textColor: 'text-primary' },
];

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

// ---------- Main screen ----------

export function ChatScreen() {
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const scrollRef = useRef<ScrollView>(null);

  const handleSend = () => {
    if (inputText.trim().length === 0) return;
    const newMessage: ChatMessage = {
      id: String(Date.now()),
      sender: 'caregiver',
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
          <Avatar name="Ba Nguyen Thi Lan" size="md" />
          <View className="ml-3 flex-1">
            <TitleText>Ba Nguyen Thi Lan</TitleText>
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
          <LabelText className="mb-4">25/03 - 31/03/2026</LabelText>

          {/* Stats grid 2x2 */}
          <View className="flex-row flex-wrap justify-between">
            {WEEKLY_STATS.map((stat) => (
              <StatCard key={stat.label} stat={stat} />
            ))}
          </View>

          {/* Risk level breakdown */}
          <Card variant="outlined" className="mt-3 p-4">
            <LabelText className="mb-3">Muc do rui ro</LabelText>
            {RISK_BARS.map((bar) => (
              <View key={bar.label} className="mb-2 flex-row items-center">
                <Text className={`w-24 font-lexend-medium text-label-lg ${bar.textColor}`}>
                  {bar.label}
                </Text>
                <View className="flex-1 h-6 rounded-full bg-surface-container-high overflow-hidden mr-3">
                  <View
                    className={`h-full rounded-full ${bar.color}`}
                    style={{ width: `${(bar.value / 12) * 100}%` }}
                  />
                </View>
                <Text className="font-lexend-semibold text-label-lg text-on-surface w-6 text-right">
                  {bar.value}
                </Text>
              </View>
            ))}
          </Card>

          {/* Previous week button */}
          <View className="mt-4">
            <Button
              title="Xem bao cao tuan truoc"
              onPress={() => {}}
              variant="outline"
            />
          </View>
        </Animated.View>
      </ScrollView>
    </SafeScreen>
  );
}
