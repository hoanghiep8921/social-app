import React from 'react';
import { View, Text } from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/core/navigation/types';
import {
  SafeScreen,
  BodyText,
  Button,
} from '@/shared/ui';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

const FEATURES = [
  {
    icon: 'shield-checkmark' as const,
    label: 'Phát hiện tin nhắn lừa đảo',
    description: 'AI phân tích và cảnh báo SMS nguy hiểm',
    color: '#0056D2',
    bg: 'bg-primary-container',
  },
  {
    icon: 'eye' as const,
    label: 'Giám sát liên kết nguy hiểm',
    description: 'Kiểm tra URL phishing tự động',
    color: '#845500',
    bg: 'bg-tertiary-container',
  },
  {
    icon: 'notifications' as const,
    label: 'Cảnh báo người thân kịp thời',
    description: 'Thông báo ngay cho gia đình khi có rủi ro',
    color: '#1B6D24',
    bg: 'bg-secondary-container',
  },
] as const;

export function WelcomeScreen({ navigation }: Props) {
  return (
    <SafeScreen edges={['top', 'bottom']}>
      <View className="flex-1 px-8">
        {/* Top spacer */}
        <View className="flex-[0.15]" />

        {/* Logo + Title */}
        <Animated.View
          entering={FadeIn.duration(800).delay(100)}
          className="items-center"
        >
          <View className="mb-5 h-24 w-24 items-center justify-center rounded-3xl bg-primary shadow-lg">
            <Ionicons name="shield-checkmark" size={48} color="#FFFFFF" />
          </View>

          <Text className="font-lexend-bold text-display-sm text-primary">
            Guardian
          </Text>

          <BodyText className="mt-3 text-center text-on-surface-variant px-4">
            Bảo vệ người thân của bạn{'\n'}khỏi lừa đảo trực tuyến
          </BodyText>
        </Animated.View>

        {/* Feature highlights */}
        <View className="mt-12 flex-1">
          {FEATURES.map((feature, index) => (
            <Animated.View
              key={feature.icon}
              entering={FadeInDown.duration(500).delay(300 + index * 150)}
              className="mb-4"
            >
              <View className="flex-row items-center rounded-2xl bg-surface-container-lowest px-5 py-4">
                <View className={`h-14 w-14 items-center justify-center rounded-2xl ${feature.bg}`}>
                  <Ionicons name={feature.icon} size={26} color={feature.color} />
                </View>
                <View className="ml-4 flex-1">
                  <Text className="font-lexend-semibold text-title-sm text-on-surface">
                    {feature.label}
                  </Text>
                  <Text className="mt-0.5 font-lexend-regular text-body-sm text-on-surface-variant">
                    {feature.description}
                  </Text>
                </View>
              </View>
            </Animated.View>
          ))}
        </View>

        {/* Bottom CTA */}
        <Animated.View
          entering={FadeInDown.duration(600).delay(800)}
          className="pb-6"
        >
          <Button
            title="Bắt đầu sử dụng"
            onPress={() => navigation.navigate('PhoneInput')}
            className="w-full"
          />
          <BodyText className="mt-5 text-center text-body-sm text-on-surface-variant">
            Đăng nhập hoặc tạo tài khoản mới bằng email
          </BodyText>
        </Animated.View>
      </View>
    </SafeScreen>
  );
}
