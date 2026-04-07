import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import {
  SafeScreen,
  HeadlineText,
  TitleText,
  BodyText,
  LabelText,
  Badge,
  Card,
  Button,
} from '@/shared/ui';
import type { RiskLevel } from '@/shared/types';

// ---------- Types ----------

interface AlertDetailData {
  riskLevel: RiskLevel;
  title: string;
  elderName: string;
  timestamp: string;
  suspiciousContent: string;
  analysisPoints: string[];
  confidence: number;
  recommendation: string;
}

// ---------- Mock data ----------

const MOCK_ALERT: AlertDetailData = {
  riskLevel: 'high',
  title: 'Canh bao: Tin nhan lua dao!',
  elderName: 'Ba Nguyen Thi Lan',
  timestamp: '03/04/2026 - 14:30',
  suspiciousContent:
    'BIDV: Tai khoan cua quy khach bi khoa do phat hien giao dich bat thuong. Vui long xac nhan tai: https://bidv-xacnhan.tk/login de tranh bi khoa vinh vien.',
  analysisPoints: [
    'Gia mao ngan hang BIDV',
    'Chua lien ket dang ngo (domain .tk)',
    'Yeu cau thong tin ca nhan',
    'Tao cam giac gap bach de ep nguoi dung hanh dong',
  ],
  confidence: 95,
  recommendation: 'Chan so nay va khong bam vao lien ket trong tin nhan.',
};

// ---------- Risk level banner colors ----------

const riskBannerConfig: Record<RiskLevel, { bg: string; border: string }> = {
  safe: { bg: 'bg-secondary-container', border: 'border-secondary' },
  low: { bg: 'bg-primary-container', border: 'border-primary' },
  medium: { bg: 'bg-tertiary-container', border: 'border-tertiary' },
  high: { bg: 'bg-error-container', border: 'border-error' },
  critical: { bg: 'bg-error', border: 'border-error-on-container' },
};

// ---------- Screen ----------

export function AlertDetailScreen() {
  const alert = MOCK_ALERT;
  const bannerConfig = riskBannerConfig[alert.riskLevel];

  return (
    <SafeScreen edges={['top', 'bottom']}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1"
        showsVerticalScrollIndicator={false}
      >
        {/* Risk Level Hero Banner */}
        <Animated.View
          entering={FadeIn.duration(400)}
          className={`items-center px-6 py-8 ${bannerConfig.bg}`}
        >
          <Badge level={alert.riskLevel} className="mb-4 px-5 py-2" />
          <HeadlineText className="text-center">{alert.title}</HeadlineText>
          <LabelText className="mt-2">{alert.elderName}</LabelText>
          <LabelText className="mt-1 text-outline">{alert.timestamp}</LabelText>
        </Animated.View>

        {/* Suspicious Content Section */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} className="px-5 pt-6">
          <TitleText className="mb-3">Noi dung dang ngo</TitleText>
          <Card variant="outlined" className="border-l-4 border-l-error">
            <BodyText className="italic text-on-surface-variant">
              "{alert.suspiciousContent}"
            </BodyText>
          </Card>
        </Animated.View>

        {/* AI Analysis Section */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)} className="px-5 pt-6">
          <TitleText className="mb-3">Phan tich chi tiet</TitleText>
          <Card variant="filled">
            {alert.analysisPoints.map((point, index) => (
              <View key={index} className="mb-3 flex-row items-start">
                <View className="mr-3 mt-1 h-6 w-6 items-center justify-center rounded-full bg-error-container">
                  <Ionicons name="alert" size={14} color="#BA1A1A" />
                </View>
                <BodyText className="flex-1">{point}</BodyText>
              </View>
            ))}

            {/* Confidence score */}
            <View className="mt-4 flex-row items-center rounded-xl bg-surface-container-low p-4">
              <Ionicons name="analytics" size={22} color="#0056D2" />
              <TitleText className="ml-3 text-primary">
                Do tin cay: {alert.confidence}%
              </TitleText>
            </View>

            {/* Recommendation */}
            <View className="mt-4 flex-row items-start rounded-xl bg-secondary-container p-4">
              <Ionicons name="shield-checkmark" size={22} color="#1B6D24" />
              <View className="ml-3 flex-1">
                <LabelText className="text-secondary-on-container">Khuyen nghi</LabelText>
                <BodyText className="mt-1">{alert.recommendation}</BodyText>
              </View>
            </View>
          </Card>
        </Animated.View>

        {/* Action Buttons */}
        <Animated.View entering={FadeInUp.delay(300).duration(400)} className="px-5 pb-8 pt-6">
          <Button
            title="Chan so nay"
            onPress={() => {}}
            variant="danger"
            icon={<Ionicons name="ban" size={20} color="#FFFFFF" />}
            className="mb-3"
          />
          <Button
            title="Bo qua canh bao"
            onPress={() => {}}
            variant="outline"
            className="mb-3"
          />
          <Button
            title="Goi cho nguoi than"
            onPress={() => {}}
            variant="secondary"
            icon={<Ionicons name="call" size={20} color="#FFFFFF" />}
          />
        </Animated.View>
      </ScrollView>
    </SafeScreen>
  );
}
