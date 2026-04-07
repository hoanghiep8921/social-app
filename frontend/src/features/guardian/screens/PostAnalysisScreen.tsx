import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  SafeScreen,
  HeadlineText,
  TitleText,
  BodyText,
  LabelText,
  Card,
  Button,
} from '@/shared/ui';
import { analyzeRisk } from '@/shared/lib/api';
import type { AppStackParamList } from '@/core/navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'PostAnalysis'>;

interface AnalysisPoint {
  icon: string;
  label: string;
  detail: string;
  suspicious: boolean;
}

const riskColors: Record<string, { text: string; bg: string; border: string }> = {
  safe: { text: 'text-secondary', bg: 'bg-secondary-container', border: 'border-l-secondary' },
  low: { text: 'text-secondary', bg: 'bg-secondary-container', border: 'border-l-secondary' },
  medium: { text: 'text-tertiary', bg: 'bg-tertiary-container', border: 'border-l-tertiary' },
  high: { text: 'text-error', bg: 'bg-error-container', border: 'border-l-error' },
  critical: { text: 'text-error', bg: 'bg-error-container', border: 'border-l-error' },
};

const riskLabels: Record<string, string> = {
  safe: 'An toàn',
  low: 'Ít nguy hiểm',
  medium: 'Đáng ngờ',
  high: 'Nguy hiểm',
  critical: 'Rất nguy hiểm',
};

export function PostAnalysisScreen({ route }: Props) {
  const { content, imageUrl, authorName } = route.params;
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    riskLevel: string;
    confidence: number;
    explanation: string;
    points: AnalysisPoint[];
    summary: string;
  } | null>(null);

  const handleAnalyze = useCallback(async () => {
    setLoading(true);
    try {
      const data = await analyzeRisk({
        type: 'suspicious_content',
        content: content,
      });

      // Parse AI explanation into detailed points
      const explanation = data.analysis.explanation;
      const riskLevel = data.analysis.risk_level;

      // Generate analysis points based on content inspection
      const points: AnalysisPoint[] = [];

      // Check for URLs
      const urls = content.match(/https?:\/\/[^\s]+/g);
      if (urls) {
        const suspicious = urls.some((u) =>
          /bit\.ly|tinyurl|\.xyz|\.tk|\.info|\.top/.test(u),
        );
        points.push({
          icon: 'globe',
          label: 'Liên kết URL',
          detail: suspicious
            ? `Phát hiện ${urls.length} liên kết đáng ngờ: ${urls.join(', ')}`
            : `${urls.length} liên kết, không phát hiện domain đáng ngờ`,
          suspicious,
        });
      }

      // Check for phone numbers
      const phones = content.match(/\b0\d{9,10}\b|\b\+84\d{9,10}\b/g);
      if (phones) {
        points.push({
          icon: 'call',
          label: 'Số điện thoại',
          detail: `Phát hiện ${phones.length} số điện thoại: ${phones.join(', ')}`,
          suspicious: true,
        });
      }

      // Check for money/banking keywords
      const bankingKeywords = ['tài khoản', 'ngân hàng', 'chuyển tiền', 'OTP', 'mật khẩu', 'xác nhận', 'khóa', 'mở khóa'];
      const foundBanking = bankingKeywords.filter((k) => content.toLowerCase().includes(k.toLowerCase()));
      if (foundBanking.length > 0) {
        points.push({
          icon: 'card',
          label: 'Từ khoá tài chính',
          detail: `Phát hiện ${foundBanking.length} từ khoá nhạy cảm: ${foundBanking.join(', ')}`,
          suspicious: foundBanking.length >= 2,
        });
      }

      // Check for urgency language
      const urgencyKeywords = ['gấp', 'ngay', 'khẩn', 'lập tức', 'hết hạn', 'cuối cùng', 'block', 'khoá vĩnh viễn'];
      const foundUrgency = urgencyKeywords.filter((k) => content.toLowerCase().includes(k.toLowerCase()));
      if (foundUrgency.length > 0) {
        points.push({
          icon: 'alarm',
          label: 'Ngôn ngữ tạo cấp bách',
          detail: `Sử dụng ${foundUrgency.length} từ gây áp lực: ${foundUrgency.join(', ')}`,
          suspicious: true,
        });
      }

      // Check for impersonation
      const impersonation = ['công an', 'ngân hàng', 'vietcombank', 'bidv', 'techcombank', 'momo', 'shopee', 'grab'];
      const foundImpersonation = impersonation.filter((k) => content.toLowerCase().includes(k.toLowerCase()));
      if (foundImpersonation.length > 0) {
        points.push({
          icon: 'person',
          label: 'Giả mạo danh tính',
          detail: `Đề cập đến: ${foundImpersonation.join(', ')} — có thể là giả mạo`,
          suspicious: riskLevel !== 'safe' && riskLevel !== 'low',
        });
      }

      // Content length check
      points.push({
        icon: 'document-text',
        label: 'Độ dài nội dung',
        detail: `${content.length} ký tự`,
        suspicious: false,
      });

      // Check for prizes/rewards
      const prizeKeywords = ['trúng thưởng', 'giải thưởng', 'nhận quà', 'miễn phí', 'khuyến mãi đặc biệt'];
      const foundPrize = prizeKeywords.filter((k) => content.toLowerCase().includes(k.toLowerCase()));
      if (foundPrize.length > 0) {
        points.push({
          icon: 'gift',
          label: 'Quà tặng / Trúng thưởng',
          detail: `Phát hiện ${foundPrize.length} dấu hiệu lừa đảo trúng thưởng: ${foundPrize.join(', ')}`,
          suspicious: true,
        });
      }

      // Overall summary
      const suspiciousCount = points.filter((p) => p.suspicious).length;
      const summary = suspiciousCount === 0
        ? 'Không phát hiện dấu hiệu đáng ngờ rõ ràng trong nội dung.'
        : `Phát hiện ${suspiciousCount}/${points.length} dấu hiệu đáng ngờ. ${explanation}`;

      setResult({
        riskLevel,
        confidence: data.analysis.confidence,
        explanation,
        points,
        summary,
      });
    } catch (err) {
      setResult({
        riskLevel: 'low',
        confidence: 0,
        explanation: err instanceof Error ? err.message : 'Không thể phân tích',
        points: [],
        summary: 'Không thể phân tích nội dung này.',
      });
    } finally {
      setLoading(false);
    }
  }, [content]);

  const colors = result ? riskColors[result.riskLevel] ?? riskColors.low : null;

  return (
    <SafeScreen edges={['bottom']}>
      <ScrollView className="flex-1" contentContainerClassName="px-5 pt-4 pb-8" showsVerticalScrollIndicator={false}>
        {/* Original content */}
        <Card variant="outlined" className="mb-4">
          {authorName ? (
            <LabelText className="mb-2">Bài viết của {authorName}</LabelText>
          ) : null}
          <BodyText className="leading-6">{content}</BodyText>
          {imageUrl ? (
            <View className="mt-3 overflow-hidden rounded-xl">
              <Image source={{ uri: imageUrl }} style={{ width: '100%', height: 160 }} contentFit="cover" />
            </View>
          ) : null}
        </Card>

        {/* Analyze button */}
        {!result && !loading ? (
          <Button
            title="Phân tích chi tiết"
            onPress={handleAnalyze}
            icon={<Ionicons name="analytics" size={18} color="#FFFFFF" />}
          />
        ) : null}

        {/* Loading */}
        {loading ? (
          <View className="items-center py-12">
            <ActivityIndicator size="large" color="#0056D2" />
            <TitleText className="mt-4">Đang phân tích...</TitleText>
            <BodyText className="mt-2 text-center text-on-surface-variant">
              AI đang kiểm tra nội dung, URL, từ khoá và các dấu hiệu lừa đảo
            </BodyText>
          </View>
        ) : null}

        {/* Results */}
        {result && colors ? (
          <>
            {/* Risk Level Hero */}
            <Animated.View entering={FadeInDown.duration(500)} className="mt-4 mb-6">
              <View className={`items-center rounded-2xl ${colors.bg} px-6 py-6`}>
                <View className="mb-3 h-16 w-16 items-center justify-center rounded-full bg-white/50">
                  <Ionicons
                    name={result.riskLevel === 'safe' || result.riskLevel === 'low' ? 'checkmark-circle' : 'warning'}
                    size={36}
                    color={result.riskLevel === 'safe' || result.riskLevel === 'low' ? '#1B6D24' : '#BA1A1A'}
                  />
                </View>
                <HeadlineText className={colors.text}>
                  {riskLabels[result.riskLevel] ?? result.riskLevel}
                </HeadlineText>
                <BodyText className="mt-2 text-center">{result.summary}</BodyText>

                {/* Confidence bar */}
                <View className="mt-4 w-full">
                  <View className="mb-1 flex-row justify-between">
                    <LabelText>Độ tin cậy AI</LabelText>
                    <LabelText>{Math.round(result.confidence * 100)}%</LabelText>
                  </View>
                  <View className="h-3 overflow-hidden rounded-full bg-white/50">
                    <View
                      className={`h-3 rounded-full ${result.riskLevel === 'safe' || result.riskLevel === 'low' ? 'bg-secondary' : result.riskLevel === 'medium' ? 'bg-tertiary' : 'bg-error'}`}
                      style={{ width: `${result.confidence * 100}%` }}
                    />
                  </View>
                </View>
              </View>
            </Animated.View>

            {/* Analysis Points */}
            <Animated.View entering={FadeInDown.delay(100).duration(500)}>
              <TitleText className="mb-3">Phân tích chi tiết</TitleText>
              {result.points.map((point, index) => (
                <Animated.View key={index} entering={FadeInDown.delay(150 + index * 80).duration(400)}>
                  <Card
                    variant="outlined"
                    className={`mb-3 border-l-4 ${point.suspicious ? 'border-l-error' : 'border-l-secondary'}`}
                  >
                    <View className="flex-row items-start">
                      <View className={`mr-3 h-10 w-10 items-center justify-center rounded-full ${point.suspicious ? 'bg-error-container' : 'bg-secondary-container'}`}>
                        <Ionicons
                          name={point.icon as any}
                          size={20}
                          color={point.suspicious ? '#BA1A1A' : '#1B6D24'}
                        />
                      </View>
                      <View className="flex-1">
                        <View className="flex-row items-center">
                          <BodyText className="font-lexend-semibold">{point.label}</BodyText>
                          <View className={`ml-2 rounded-full px-2 py-0.5 ${point.suspicious ? 'bg-error-container' : 'bg-secondary-container'}`}>
                            <Text className={`font-lexend-medium text-label-sm ${point.suspicious ? 'text-error' : 'text-secondary'}`}>
                              {point.suspicious ? '⚠ Đáng ngờ' : '✓ Bình thường'}
                            </Text>
                          </View>
                        </View>
                        <BodyText className="mt-1 text-body-sm text-on-surface-variant">
                          {point.detail}
                        </BodyText>
                      </View>
                    </View>
                  </Card>
                </Animated.View>
              ))}
            </Animated.View>

            {/* AI Explanation */}
            <Animated.View entering={FadeInDown.delay(300).duration(500)} className="mt-2">
              <TitleText className="mb-3">Kết luận AI</TitleText>
              <Card variant="filled">
                <View className="flex-row items-start">
                  <Ionicons name="sparkles" size={20} color="#0056D2" />
                  <BodyText className="ml-3 flex-1 leading-6">{result.explanation}</BodyText>
                </View>
              </Card>
            </Animated.View>

            {/* Re-analyze */}
            <View className="mt-6">
              <Button
                title="Phân tích lại"
                onPress={handleAnalyze}
                variant="outline"
                icon={<Ionicons name="refresh" size={16} color="#0056D2" />}
              />
            </View>
          </>
        ) : null}
      </ScrollView>
    </SafeScreen>
  );
}
