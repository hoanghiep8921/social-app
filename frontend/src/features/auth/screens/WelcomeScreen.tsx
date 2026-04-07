import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, {
  FadeInDown,
  FadeIn,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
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
    label: 'Phat hien tin nhan lua dao',
    description: 'AI phan tich va canh bao SMS nguy hiem',
    color: '#0056D2',
    bg: 'bg-primary-container',
  },
  {
    icon: 'eye' as const,
    label: 'Giam sat lien ket nguy hiem',
    description: 'Kiem tra URL phishing tu dong',
    color: '#845500',
    bg: 'bg-tertiary-container',
  },
  {
    icon: 'notifications' as const,
    label: 'Canh bao nguoi than kip thoi',
    description: 'Thong bao ngay cho gia dinh khi co rui ro',
    color: '#1B6D24',
    bg: 'bg-secondary-container',
  },
] as const;

export function WelcomeScreen({ navigation }: Props) {
  // Subtle floating animation for the logo
  const logoFloat = useSharedValue(0);

  useEffect(() => {
    logoFloat.set(
      withRepeat(
        withSequence(
          withTiming(-4, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      ),
    );
  }, [logoFloat]);

  const logoFloatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: logoFloat.get() }],
  }));

  return (
    <SafeScreen edges={['top', 'bottom']}>
      <View className="flex-1 px-8">
        {/* Top spacer */}
        <View className="flex-[0.15]" />

        {/* Logo + Title */}
        <View className="items-center">
          <Animated.View
            entering={ZoomIn.duration(600).springify().damping(12)}
            style={logoFloatStyle}
            className="mb-5 h-24 w-24 items-center justify-center rounded-3xl bg-primary shadow-lg"
          >
            <Ionicons name="shield-checkmark" size={48} color="#FFFFFF" />
          </Animated.View>

          <Animated.View entering={FadeIn.duration(600).delay(300)}>
            <Text className="font-lexend-bold text-display-sm text-primary text-center">
              Guardian
            </Text>
          </Animated.View>

          <Animated.View entering={FadeIn.duration(600).delay(500)}>
            <BodyText className="mt-3 text-center text-on-surface-variant px-4">
              Bao ve nguoi than cua ban{'\n'}khoi lua dao truc tuyen
            </BodyText>
          </Animated.View>
        </View>

        {/* Feature highlights */}
        <View className="mt-12 flex-1">
          {FEATURES.map((feature, index) => (
            <Animated.View
              key={feature.icon}
              entering={FadeInDown.duration(400).delay(600 + index * 120).springify()}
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
          entering={FadeInDown.duration(500).delay(1000).springify()}
          className="pb-6"
        >
          <Button
            title="Bat dau su dung"
            onPress={() => navigation.navigate('PhoneInput')}
            className="w-full"
          />
          <BodyText className="mt-5 text-center text-body-sm text-on-surface-variant">
            Dang nhap hoac tao tai khoan moi bang email
          </BodyText>
        </Animated.View>
      </View>
    </SafeScreen>
  );
}
