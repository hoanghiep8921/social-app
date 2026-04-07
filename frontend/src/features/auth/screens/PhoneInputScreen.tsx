import React, { useState, useCallback } from 'react';
import { View, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/core/navigation/types';
import { useAuth } from '@/core/providers/AuthProvider';
import {
  SafeScreen,
  HeadlineText,
  BodyText,
  Input,
  Button,
} from '@/shared/ui';

type Props = NativeStackScreenProps<AuthStackParamList, 'PhoneInput'>;

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function PhoneInputScreen({ navigation }: Props) {
  const { signInWithOtp } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isValid = isValidEmail(email);

  const handleContinue = useCallback(async () => {
    if (!isValid) return;
    setError('');
    setLoading(true);

    const { error: otpError } = await signInWithOtp(email.trim());

    setLoading(false);

    if (otpError) {
      setError(otpError.message);
      return;
    }

    navigation.navigate('OTPVerify', { email: email.trim() });
  }, [isValid, email, signInWithOtp, navigation]);

  return (
    <SafeScreen edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Header */}
        <View className="px-4 pt-2">
          <Pressable
            onPress={() => navigation.goBack()}
            className="h-12 w-12 items-center justify-center rounded-full"
          >
            <Ionicons name="chevron-back" size={28} color="#1C1B1F" />
          </Pressable>
        </View>

        <View className="flex-1 px-6 pt-4">
          <Animated.View entering={FadeInDown.duration(500).delay(100)}>
            <HeadlineText>Nhập email</HeadlineText>
            <BodyText className="mt-2 text-on-surface-variant">
              Chúng tôi sẽ gửi mã xác minh 6 số đến email của bạn
            </BodyText>
          </Animated.View>

          {/* Email input */}
          <Animated.View
            entering={FadeInDown.duration(500).delay(250)}
            className="mt-8"
          >
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="example@gmail.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={error}
            />
          </Animated.View>
        </View>

        {/* Bottom button */}
        <Animated.View
          entering={FadeInDown.duration(500).delay(400)}
          className="px-6 pb-4"
        >
          <Button
            title="Tiếp tục"
            onPress={handleContinue}
            loading={loading}
            disabled={!isValid}
            className="w-full"
          />
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}
