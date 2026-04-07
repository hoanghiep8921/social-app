import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  RefreshControl,
  Alert,
  ActivityIndicator,
  Clipboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import {
  SafeScreen,
  HeadlineText,
  TitleText,
  BodyText,
  LabelText,
  Card,
  Badge,
  Button,
  KeyboardDoneBar,
} from '@/shared/ui';
import type { RiskLevel, RiskEvent } from '@/shared/types';
import { useAnalyzeRisk, useRiskEvents } from '@/entities/risk-event/hooks';
import { useTranslation } from 'react-i18next';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface MessageItem {
  id: string;
  content: string;
  result?: {
    level: RiskLevel;
    explanation: string;
    confidence: number;
  };
  checking: boolean;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const levelConfig: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  safe: { label: 'An toàn', color: '#1B6D24', bg: 'bg-secondary-container', icon: 'checkmark-circle' },
  low: { label: 'Thấp', color: '#1B6D24', bg: 'bg-secondary-container', icon: 'checkmark-circle' },
  medium: { label: 'Đáng ngờ', color: '#845500', bg: 'bg-tertiary-container', icon: 'warning' },
  high: { label: 'Nguy hiểm', color: '#BA1A1A', bg: 'bg-error-container', icon: 'alert-circle' },
  critical: { label: 'Rất nguy hiểm', color: '#BA1A1A', bg: 'bg-error-container', icon: 'alert-circle' },
};

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Vừa xong';
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  return `${Math.floor(hours / 24)} ngày trước`;
}

// ---------------------------------------------------------------------------
// Message Result Card
// ---------------------------------------------------------------------------

const MessageResultCard = React.memo(function MessageResultCard({
  item,
  onRemove,
}: {
  item: MessageItem;
  onRemove: (id: string) => void;
}) {
  const config = item.result ? levelConfig[item.result.level] ?? levelConfig.low : null;

  return (
    <Card variant="elevated" className="mb-3">
      {/* Content */}
      <BodyText numberOfLines={3} className="text-body-sm">{item.content}</BodyText>

      {/* Result */}
      {item.checking ? (
        <View className="mt-3 flex-row items-center">
          <ActivityIndicator size="small" color="#0056D2" />
          <LabelText className="ml-2">Đang phân tích...</LabelText>
        </View>
      ) : item.result && config ? (
        <View className={`mt-3 rounded-xl ${config.bg} px-4 py-3`}>
          <View className="flex-row items-center">
            <Ionicons name={config.icon as any} size={18} color={config.color} />
            <Text className="ml-2 font-lexend-semibold text-label-lg" style={{ color: config.color }}>
              {config.label}
            </Text>
            <View className="flex-1" />
            <Text className="font-lexend-medium text-label-sm" style={{ color: config.color }}>
              {Math.round(item.result.confidence * 100)}%
            </Text>
          </View>
          <BodyText className="mt-2 text-body-sm">{item.result.explanation}</BodyText>
        </View>
      ) : null}

      {/* Remove button */}
      <Pressable
        onPress={() => onRemove(item.id)}
        className="absolute right-2 top-2 h-8 w-8 items-center justify-center rounded-full"
      >
        <Ionicons name="close" size={16} color="#74777F" />
      </Pressable>
    </Card>
  );
});

// ---------------------------------------------------------------------------
// Scam Check Screen
// ---------------------------------------------------------------------------

export function ScamCheckScreen() {
  const [mode, setMode] = useState<'single' | 'batch'>('single');
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const analyzeRisk = useAnalyzeRisk();
  const { data: recentEvents, refetch } = useRiskEvents();
  const [refreshing, setRefreshing] = useState(false);

  // Single check result
  const [singleResult, setSingleResult] = useState<{
    level: RiskLevel;
    title: string;
    explanation: string;
    confidence: number;
  } | null>(null);

  // Add message to batch
  const handleAddMessage = useCallback(() => {
    if (!inputText.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: String(Date.now()), content: inputText.trim(), checking: false },
    ]);
    setInputText('');
  }, [inputText]);

  // Paste from clipboard and split by newlines
  const handlePasteMultiple = useCallback(async () => {
    try {
      const text = await Clipboard.getString();
      if (!text?.trim()) {
        Alert.alert('Clipboard trống', 'Không có nội dung nào trong clipboard');
        return;
      }
      // Split by double newline or "---" separator
      const parts = text.split(/\n{2,}|---+/).filter((p) => p.trim().length > 5);
      if (parts.length === 0) {
        // Single message
        setMessages((prev) => [
          ...prev,
          { id: String(Date.now()), content: text.trim(), checking: false },
        ]);
      } else {
        const newItems = parts.map((p, i) => ({
          id: `${Date.now()}-${i}`,
          content: p.trim(),
          checking: false,
        }));
        setMessages((prev) => [...prev, ...newItems]);
      }
      Alert.alert('Đã thêm', `${parts.length || 1} tin nhắn từ clipboard`);
    } catch {
      Alert.alert('Lỗi', 'Không thể đọc clipboard');
    }
  }, []);

  // Check single message
  const handleCheckSingle = useCallback(async () => {
    if (!inputText.trim()) return;
    setSingleResult(null);

    const isUrl = /https?:\/\//.test(inputText) || /\.\w{2,}\//.test(inputText);
    const type = isUrl ? 'phishing_url' : 'sms_scam';

    try {
      const data = await analyzeRisk.mutateAsync({ type, content: inputText.trim() });
      setSingleResult({
        level: data.analysis.risk_level,
        title: levelConfig[data.analysis.risk_level]?.label ?? 'Kết quả',
        explanation: data.analysis.explanation,
        confidence: data.analysis.confidence,
      });
      refetch();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Lỗi';
      setSingleResult({
        level: 'medium',
        title: 'Không thể phân tích',
        explanation: `Lỗi: ${msg}`,
        confidence: 0,
      });
    }
  }, [inputText, analyzeRisk, refetch]);

  // Check all batch messages
  const handleCheckAll = useCallback(async () => {
    const unchecked = messages.filter((m) => !m.result && !m.checking);
    if (unchecked.length === 0) {
      Alert.alert('Không có tin nhắn mới', 'Tất cả tin nhắn đã được kiểm tra');
      return;
    }

    // Mark all as checking
    setMessages((prev) =>
      prev.map((m) => (!m.result ? { ...m, checking: true } : m)),
    );

    // Check each message
    for (const msg of unchecked) {
      try {
        const isUrl = /https?:\/\//.test(msg.content) || /\.\w{2,}\//.test(msg.content);
        const type = isUrl ? 'phishing_url' : 'sms_scam';
        const data = await analyzeRisk.mutateAsync({ type, content: msg.content });

        setMessages((prev) =>
          prev.map((m) =>
            m.id === msg.id
              ? {
                  ...m,
                  checking: false,
                  result: {
                    level: data.analysis.risk_level as RiskLevel,
                    explanation: data.analysis.explanation,
                    confidence: data.analysis.confidence,
                  },
                }
              : m,
          ),
        );
      } catch {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msg.id
              ? { ...m, checking: false, result: { level: 'low' as RiskLevel, explanation: 'Không thể phân tích', confidence: 0 } }
              : m,
          ),
        );
      }
    }
    refetch();
  }, [messages, analyzeRisk, refetch]);

  // Check single message in batch
  const handleCheckOne = useCallback(async (id: string) => {
    const msg = messages.find((m) => m.id === id);
    if (!msg || msg.checking) return;

    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, checking: true } : m)));

    try {
      const isUrl = /https?:\/\//.test(msg.content) || /\.\w{2,}\//.test(msg.content);
      const type = isUrl ? 'phishing_url' : 'sms_scam';
      const data = await analyzeRisk.mutateAsync({ type, content: msg.content });

      setMessages((prev) =>
        prev.map((m) =>
          m.id === id
            ? { ...m, checking: false, result: { level: data.analysis.risk_level as RiskLevel, explanation: data.analysis.explanation, confidence: data.analysis.confidence } }
            : m,
        ),
      );
    } catch {
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, checking: false, result: { level: 'low' as RiskLevel, explanation: 'Không thể phân tích', confidence: 0 } } : m)),
      );
    }
  }, [messages, analyzeRisk]);

  const handleRemoveMessage = useCallback((id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Stats
  const checkedCount = messages.filter((m) => m.result).length;
  const dangerCount = messages.filter((m) => m.result && ['medium', 'high', 'critical'].includes(m.result.level)).length;

  const historyItems = useMemo(() => {
    return (recentEvents ?? []).slice(0, 5).map((event: RiskEvent) => ({
      id: event.id,
      preview: event.content.slice(0, 50) + (event.content.length > 50 ? '...' : ''),
      level: event.risk_level as RiskLevel,
      time: formatTimeAgo(event.created_at),
    }));
  }, [recentEvents]);

  return (
    <SafeScreen>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1"
        contentContainerClassName="px-5 pb-8"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <HeadlineText className="mb-4 mt-4">Kiểm tra lừa đảo</HeadlineText>

        {/* Mode selector */}
        <View className="mb-4 flex-row rounded-2xl bg-surface-container p-1.5">
          <Pressable
            onPress={() => setMode('single')}
            className={`min-h-[44px] flex-1 flex-row items-center justify-center rounded-xl ${mode === 'single' ? 'bg-primary' : ''}`}
          >
            <Ionicons name="chatbubble" size={16} color={mode === 'single' ? '#FFFFFF' : '#44464F'} />
            <Text className={`ml-1.5 font-lexend-medium text-label-md ${mode === 'single' ? 'text-white' : 'text-on-surface-variant'}`}>
              Kiểm tra 1
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setMode('batch')}
            className={`min-h-[44px] flex-1 flex-row items-center justify-center rounded-xl ${mode === 'batch' ? 'bg-primary' : ''}`}
          >
            <Ionicons name="layers" size={16} color={mode === 'batch' ? '#FFFFFF' : '#44464F'} />
            <Text className={`ml-1.5 font-lexend-medium text-label-md ${mode === 'batch' ? 'text-white' : 'text-on-surface-variant'}`}>
              Kiểm tra hàng loạt
            </Text>
          </Pressable>
        </View>

        {/* ===== SINGLE MODE ===== */}
        {mode === 'single' ? (
          <>
            <Card variant="elevated" className="mb-5">
              <LabelText className="mb-2">Nội dung cần kiểm tra</LabelText>
              <TextInput
                className="min-h-[120px] rounded-xl bg-surface-container-low px-4 py-3 font-lexend-regular text-body-md text-on-surface"
                placeholder="Dán tin nhắn hoặc liên kết cần kiểm tra..."
                placeholderTextColor="#74777F"
                multiline
                textAlignVertical="top"
                value={inputText}
                onChangeText={setInputText}
                inputAccessoryViewID="scam-check-done"
              />
              <KeyboardDoneBar nativeID="scam-check-done" />
              <View className="mt-4">
                <Button
                  title="Kiểm tra ngay"
                  onPress={handleCheckSingle}
                  loading={analyzeRisk.isPending}
                  disabled={!inputText.trim()}
                  icon={<Ionicons name="shield-checkmark" size={18} color="#FFFFFF" />}
                />
              </View>
            </Card>

            {/* Single result */}
            {singleResult ? (
              <Animated.View entering={FadeInDown.duration(400)}>
                <Card variant="elevated" className={`mb-5 border-l-4 ${
                  singleResult.level === 'safe' || singleResult.level === 'low' ? 'border-l-secondary'
                    : singleResult.level === 'medium' ? 'border-l-tertiary' : 'border-l-error'
                }`}>
                  <View className="mb-2 flex-row items-center">
                    <Badge level={singleResult.level} className="mr-3" />
                    <TitleText>{singleResult.title}</TitleText>
                  </View>
                  <BodyText className="text-on-surface-variant">{singleResult.explanation}</BodyText>
                  {/* Confidence */}
                  <View className="mt-3">
                    <View className="mb-1 flex-row items-center justify-between">
                      <LabelText>Độ tin cậy</LabelText>
                      <LabelText>{Math.round(singleResult.confidence * 100)}%</LabelText>
                    </View>
                    <View className="h-2.5 overflow-hidden rounded-full bg-surface-container">
                      <View
                        className={`h-2.5 rounded-full ${singleResult.level === 'safe' || singleResult.level === 'low' ? 'bg-secondary' : singleResult.level === 'medium' ? 'bg-tertiary' : 'bg-error'}`}
                        style={{ width: `${singleResult.confidence * 100}%` }}
                      />
                    </View>
                  </View>
                </Card>
              </Animated.View>
            ) : null}
          </>
        ) : null}

        {/* ===== BATCH MODE ===== */}
        {mode === 'batch' ? (
          <>
            {/* Input + Add */}
            <Card variant="elevated" className="mb-4">
              <LabelText className="mb-2">Thêm tin nhắn</LabelText>
              <TextInput
                className="min-h-[80px] rounded-xl bg-surface-container-low px-4 py-3 font-lexend-regular text-body-md text-on-surface"
                placeholder="Dán tin nhắn cần kiểm tra..."
                placeholderTextColor="#74777F"
                multiline
                textAlignVertical="top"
                value={inputText}
                onChangeText={setInputText}
                inputAccessoryViewID="scam-batch-done"
              />
              <KeyboardDoneBar nativeID="scam-batch-done" />
              <View className="mt-3 flex-row gap-2">
                <View className="flex-1">
                  <Button
                    title="Thêm"
                    onPress={handleAddMessage}
                    disabled={!inputText.trim()}
                    icon={<Ionicons name="add" size={16} color="#FFFFFF" />}
                  />
                </View>
                <Pressable
                  onPress={handlePasteMultiple}
                  className="min-h-[48px] flex-row items-center justify-center rounded-2xl bg-tertiary-container px-4"
                >
                  <Ionicons name="clipboard" size={16} color="#845500" />
                  <Text className="ml-1.5 font-lexend-medium text-label-md text-tertiary">Dán nhiều</Text>
                </Pressable>
              </View>
            </Card>

            {/* Batch stats */}
            {messages.length > 0 ? (
              <View className="mb-4 flex-row gap-3">
                <Card variant="filled" className="flex-1 items-center py-3">
                  <Text className="font-lexend-bold text-title-md text-on-surface">{messages.length}</Text>
                  <LabelText className="text-label-sm">Tin nhắn</LabelText>
                </Card>
                <Card variant="filled" className="flex-1 items-center py-3">
                  <Text className="font-lexend-bold text-title-md text-secondary">{checkedCount}</Text>
                  <LabelText className="text-label-sm">Đã kiểm tra</LabelText>
                </Card>
                <Card variant="filled" className="flex-1 items-center py-3">
                  <Text className="font-lexend-bold text-title-md text-error">{dangerCount}</Text>
                  <LabelText className="text-label-sm">Nguy hiểm</LabelText>
                </Card>
              </View>
            ) : null}

            {/* Check all button */}
            {messages.length > 0 ? (
              <View className="mb-4">
                <Button
                  title={`Kiểm tra tất cả (${messages.filter((m) => !m.result).length} chưa kiểm tra)`}
                  onPress={handleCheckAll}
                  disabled={messages.every((m) => !!m.result || m.checking)}
                  icon={<Ionicons name="shield-checkmark" size={18} color="#FFFFFF" />}
                />
              </View>
            ) : null}

            {/* Message list */}
            {messages.map((item, index) => (
              <Animated.View key={item.id} entering={FadeInDown.delay(index * 50).duration(300)}>
                <Pressable onPress={() => !item.result && !item.checking && handleCheckOne(item.id)}>
                  <MessageResultCard item={item} onRemove={handleRemoveMessage} />
                </Pressable>
              </Animated.View>
            ))}

            {messages.length === 0 ? (
              <View className="items-center py-12">
                <Ionicons name="chatbubbles-outline" size={40} color="#74777F" />
                <BodyText className="mt-3 text-center text-on-surface-variant">
                  Thêm tin nhắn bằng cách nhập hoặc dán từ clipboard
                </BodyText>
              </View>
            ) : null}
          </>
        ) : null}

        {/* Quick check buttons */}
        <TitleText className="mb-3 mt-2">Kiểm tra nhanh</TitleText>
        <View className="mb-6 flex-row gap-3">
          <Pressable
            onPress={() => setInputText('BIDV thông báo tài khoản bị khóa. Truy cập bit.ly/bidv-unlock để mở khóa')}
            className="min-h-[56px] flex-1 flex-row items-center justify-center rounded-2xl bg-primary-container px-4"
          >
            <Ionicons name="chatbubble-outline" size={18} color="#001B3E" />
            <Text className="ml-2 font-lexend-medium text-label-md text-primary-on-container">SMS mẫu</Text>
          </Pressable>
          <Pressable
            onPress={() => setInputText('https://banking-vn.xyz/login')}
            className="min-h-[56px] flex-1 flex-row items-center justify-center rounded-2xl bg-tertiary-container px-4"
          >
            <Ionicons name="globe-outline" size={18} color="#2A1700" />
            <Text className="ml-2 font-lexend-medium text-label-md text-tertiary-on-container">URL mẫu</Text>
          </Pressable>
        </View>

        {/* History */}
        {historyItems.length > 0 ? (
          <Card variant="elevated" className="mb-4">
            <TitleText className="mb-2">Lịch sử kiểm tra</TitleText>
            {historyItems.map((item) => (
              <View key={item.id} className="flex-row items-center border-b border-outline-variant py-3 last:border-b-0">
                <View className="mr-3 flex-1">
                  <BodyText numberOfLines={1} className="text-body-sm">{item.preview}</BodyText>
                  <LabelText className="mt-0.5 text-label-sm">{item.time}</LabelText>
                </View>
                <Badge level={item.level} />
              </View>
            ))}
          </Card>
        ) : null}
      </ScrollView>
    </SafeScreen>
  );
}
