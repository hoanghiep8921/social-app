import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  FadeIn,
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
  Button,
} from '@/shared/ui';
import type { RiskLevel } from '@/shared/types';

// ---------------------------------------------------------------------------
// Mock data
// ---------------------------------------------------------------------------

interface CheckResult {
  level: RiskLevel;
  title: string;
  explanation: string;
  confidence: number;
}

interface HistoryItem {
  id: string;
  preview: string;
  level: RiskLevel;
  time: string;
}

const MOCK_RESULT_DANGER: CheckResult = {
  level: 'critical',
  title: 'Canh bao: Tin nhan lua dao!',
  explanation:
    'Tin nhan nay gia mao ngan hang BIDV yeu cau truy cap duong link la. Ngan hang khong bao gio yeu cau xac thuc qua SMS voi link nhu vay. Day la hinh thuc lua dao phishing nham danh cap thong tin tai khoan.',
  confidence: 0.95,
};

const MOCK_RESULT_SAFE: CheckResult = {
  level: 'safe',
  title: 'An toan',
  explanation:
    'Tin nhan nay den tu nha mang Viettel thong bao nap tien thanh cong. Noi dung hop le va khong chua yeu to dang ngo.',
  confidence: 0.92,
};

const MOCK_HISTORY: HistoryItem[] = [
  {
    id: '1',
    preview: 'BIDV thong bao tai khoan cua ban bi khoa...',
    level: 'critical',
    time: '10 phut truoc',
  },
  {
    id: '2',
    preview: 'Viettel: Tai khoan da duoc nap 100,000d',
    level: 'safe',
    time: '1 gio truoc',
  },
  {
    id: '3',
    preview: 'https://banking-vn.xyz/login',
    level: 'high',
    time: '2 gio truoc',
  },
  {
    id: '4',
    preview: 'Ban co don hang can xac nhan tai Shopee...',
    level: 'medium',
    time: '3 gio truoc',
  },
  {
    id: '5',
    preview: 'Ma OTP cua ban la 482910. Khong chia se...',
    level: 'safe',
    time: 'Hom qua',
  },
];

// ---------------------------------------------------------------------------
// Confidence Bar
// ---------------------------------------------------------------------------

interface ConfidenceBarProps {
  confidence: number;
  level: RiskLevel;
}

function ConfidenceBar({ confidence, level }: ConfidenceBarProps) {
  const barColor =
    level === 'safe' || level === 'low'
      ? 'bg-secondary'
      : level === 'medium'
        ? 'bg-tertiary'
        : 'bg-error';

  return (
    <View className="mt-4">
      <View className="mb-2 flex-row items-center justify-between">
        <LabelText>Do tin cay</LabelText>
        <LabelText className="text-on-surface">
          {Math.round(confidence * 100)}%
        </LabelText>
      </View>
      <View className="h-3 overflow-hidden rounded-full bg-surface-container">
        <View
          className={`h-3 rounded-full ${barColor}`}
          style={{ width: `${confidence * 100}%` }}
        />
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// History Item
// ---------------------------------------------------------------------------

interface HistoryRowProps {
  preview: string;
  level: RiskLevel;
  time: string;
}

const HistoryRow = React.memo(function HistoryRow({
  preview,
  level,
  time,
}: HistoryRowProps) {
  return (
    <View className="flex-row items-center border-b border-outline-variant py-3 last:border-b-0">
      <View className="mr-3 flex-1">
        <BodyText numberOfLines={1}>{preview}</BodyText>
        <LabelText className="mt-0.5 text-body-sm">{time}</LabelText>
      </View>
      <Badge level={level} />
    </View>
  );
});

// ---------------------------------------------------------------------------
// Scam Check Screen
// ---------------------------------------------------------------------------

export function ScamCheckScreen() {
  const [inputText, setInputText] = useState('');
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const handleCheck = useCallback(() => {
    if (!inputText.trim()) return;

    setChecking(true);
    setResult(null);

    // Simulate API call
    setTimeout(() => {
      const isDangerous =
        inputText.toLowerCase().includes('bit.ly') ||
        inputText.toLowerCase().includes('khoa') ||
        inputText.toLowerCase().includes('banking') ||
        inputText.toLowerCase().includes('truy cap');

      setResult(isDangerous ? MOCK_RESULT_DANGER : MOCK_RESULT_SAFE);
      setChecking(false);
    }, 1500);
  }, [inputText]);

  const handleQuickSMS = useCallback(() => {
    setInputText(
      'BIDV thong bao tai khoan cua ban bi khoa. Truy cap link de mo khoa: bit.ly/bidv-unlock',
    );
  }, []);

  const handleQuickClipboard = useCallback(() => {
    setInputText('https://banking-vn.xyz/login');
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setResult(null);
    setInputText('');
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const renderHistoryRow = useCallback(
    (item: HistoryItem) => (
      <HistoryRow
        key={item.id}
        preview={item.preview}
        level={item.level}
        time={item.time}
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
        <HeadlineText className="mb-5 mt-4">Kiem tra lua dao</HeadlineText>

        {/* Input Section */}
        <Card variant="elevated" className="mb-5">
          <LabelText className="mb-2">Noi dung can kiem tra</LabelText>
          <TextInput
            className="min-h-[120px] rounded-xl bg-surface-container-low px-4 py-3 font-lexend-regular text-body-md text-on-surface"
            placeholder="Dan tin nhan hoac lien ket can kiem tra..."
            placeholderTextColor="#74777F"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            value={inputText}
            onChangeText={setInputText}
          />
          <View className="mt-4">
            <Button
              title="Kiem tra ngay"
              onPress={handleCheck}
              loading={checking}
              disabled={!inputText.trim()}
              icon={
                <Ionicons name="shield-checkmark" size={20} color="#FFFFFF" />
              }
            />
          </View>
        </Card>

        {/* Result Section */}
        {result != null ? (
          <Animated.View entering={FadeInDown.duration(400)}>
            <Card
              variant="elevated"
              className={`mb-5 border-l-4 ${
                result.level === 'safe' || result.level === 'low'
                  ? 'border-l-secondary'
                  : result.level === 'medium'
                    ? 'border-l-tertiary'
                    : 'border-l-error'
              }`}
            >
              <View className="mb-3 flex-row items-center">
                <Badge level={result.level} className="mr-3" />
                <Ionicons
                  name={
                    result.level === 'safe' || result.level === 'low'
                      ? 'checkmark-circle'
                      : 'warning'
                  }
                  size={24}
                  color={
                    result.level === 'safe' || result.level === 'low'
                      ? '#1B6D24'
                      : '#BA1A1A'
                  }
                />
              </View>
              <TitleText className="mb-2">{result.title}</TitleText>
              <BodyText className="text-on-surface-variant">
                {result.explanation}
              </BodyText>
              <ConfidenceBar
                confidence={result.confidence}
                level={result.level}
              />
            </Card>
          </Animated.View>
        ) : null}

        {/* Quick Check Options */}
        <TitleText className="mb-3">Kiem tra nhanh</TitleText>
        <View className="mb-6 flex-row gap-3">
          <Pressable
            onPress={handleQuickSMS}
            className="min-h-[56px] flex-1 flex-row items-center justify-center rounded-2xl bg-primary-container px-4"
          >
            <Ionicons name="chatbubble-outline" size={20} color="#001B3E" />
            <Text className="ml-2 font-lexend-medium text-label-lg text-primary-on-container">
              SMS gan day
            </Text>
          </Pressable>
          <Pressable
            onPress={handleQuickClipboard}
            className="min-h-[56px] flex-1 flex-row items-center justify-center rounded-2xl bg-tertiary-container px-4"
          >
            <Ionicons name="clipboard-outline" size={20} color="#2A1700" />
            <Text className="ml-2 font-lexend-medium text-label-lg text-tertiary-on-container">
              Tu clipboard
            </Text>
          </Pressable>
        </View>

        {/* History Section */}
        <Card variant="elevated" className="mb-4">
          <TitleText className="mb-2">Lich su kiem tra</TitleText>
          {MOCK_HISTORY.map(renderHistoryRow)}
        </Card>
      </ScrollView>
    </SafeScreen>
  );
}
