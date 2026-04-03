import React, { useState, useCallback } from 'react';
import { View, Pressable, Text, KeyboardAvoidingView, Platform } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/core/navigation/types';
import { useAuth } from '@/core/providers/AuthProvider';
import {
  SafeScreen,
  HeadlineText,
  BodyText,
  LabelText,
  Input,
  Button,
} from '@/shared/ui';

type Props = NativeStackScreenProps<AuthStackParamList, 'PhoneInput'>;

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `+84${digits.slice(1)}`;
  }
  if (digits.startsWith('84')) {
    return `+${digits}`;
  }
  return `+84${digits}`;
}

function isValidVietnamesePhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  // Vietnamese mobile: 0[3|5|7|8|9]xxxxxxxx (10 digits)
  if (digits.startsWith('0')) {
    return /^0[35789]\d{8}$/.test(digits);
  }
  // Without leading 0
  if (digits.length >= 9 && digits.length <= 10) {
    return /^[35789]\d{8}$/.test(digits);
  }
  return false;
}

export function PhoneInputScreen({ navigation }: Props) {
  const { signInWithOtp } = useAuth();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isValid = isValidVietnamesePhone(phone);

  const handleContinue = useCallback(async () => {
    if (!isValid) return;
    setError('');
    setLoading(true);

    const normalized = normalizePhone(phone);
    const { error: otpError } = await signInWithOtp(normalized);

    setLoading(false);

    if (otpError) {
      setError(otpError.message);
      return;
    }

    navigation.navigate('OTPVerify', { phone: normalized });
  }, [isValid, phone, signInWithOtp, navigation]);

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
            <HeadlineText>Nh\u1eadp s\u1ed1 \u0111i\u1ec7n tho\u1ea1i</HeadlineText>
            <BodyText className="mt-2 text-on-surface-variant">
              Ch\u00fang t\u00f4i s\u1ebd g\u1eedi m\u00e3 x\u00e1c minh \u0111\u1ebfn s\u1ed1 \u0111i\u1ec7n tho\u1ea1i c\u1ee7a b\u1ea1n
            </BodyText>
          </Animated.View>

          {/* Phone input area */}
          <Animated.View
            entering={FadeInDown.duration(500).delay(250)}
            className="mt-8"
          >
            <LabelText className="mb-2">S\u1ed1 \u0111i\u1ec7n tho\u1ea1i</LabelText>
            <View className="flex-row items-center gap-3">
              {/* Country code */}
              <View className="min-h-[56px] flex-row items-center justify-center rounded-xl bg-surface-container-low px-4">
                <Text className="font-lexend-regular text-body-md">
                  {'\ud83c\uddfb\ud83c\uddf3'}
                </Text>
                <Text className="ml-2 font-lexend-medium text-body-md text-on-surface">
                  +84
                </Text>
              </View>

              {/* Phone number */}
              <View className="flex-1">
                <Input
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="912 345 678"
                  keyboardType="phone-pad"
                  maxLength={12}
                  error={error}
                />
              </View>
            </View>

            <BodyText className="mt-3 text-on-surface-variant">
              V\u00ed d\u1ee5: 0912 345 678
            </BodyText>
          </Animated.View>
        </View>

        {/* Bottom button */}
        <Animated.View
          entering={FadeInDown.duration(500).delay(400)}
          className="px-6 pb-4"
        >
          <Button
            title="Ti\u1ebfp t\u1ee5c"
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
