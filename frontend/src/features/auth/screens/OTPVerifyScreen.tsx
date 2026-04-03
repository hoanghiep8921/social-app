import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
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
  Button,
} from '@/shared/ui';

type Props = NativeStackScreenProps<AuthStackParamList, 'OTPVerify'>;

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

export function OTPVerifyScreen({ navigation, route }: Props) {
  const { phone } = route.params;
  const { verifyOtp, signInWithOtp } = useAuth();

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(RESEND_SECONDS);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  // Auto-focus first input
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleChange = useCallback(
    (text: string, index: number) => {
      const digit = text.replace(/\D/g, '').slice(-1);

      setOtp((prev) => {
        const next = [...prev];
        next[index] = digit;
        return next;
      });
      setError('');

      if (digit && index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }

      // Auto-submit when last digit entered
      if (digit && index === OTP_LENGTH - 1) {
        const fullOtp = otp
          .map((d, i) => (i === index ? digit : d))
          .join('');
        if (fullOtp.length === OTP_LENGTH) {
          handleVerify(fullOtp);
        }
      }
    },
    [otp],
  );

  const handleKeyPress = useCallback(
    (key: string, index: number) => {
      if (key === 'Backspace' && !otp[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
        setOtp((prev) => {
          const next = [...prev];
          next[index - 1] = '';
          return next;
        });
      }
    },
    [otp],
  );

  const handleVerify = useCallback(
    async (code: string) => {
      setLoading(true);
      setError('');

      const { error: verifyError } = await verifyOtp(phone, code);

      setLoading(false);

      if (verifyError) {
        setError('M\u00e3 x\u00e1c minh kh\u00f4ng \u0111\u00fang. Vui l\u00f2ng th\u1eed l\u1ea1i.');
        return;
      }

      // On success, AuthProvider will detect the session change.
      // Navigate to ProfileSetup for new users.
      navigation.navigate('ProfileSetup');
    },
    [phone, verifyOtp, navigation],
  );

  const handleResend = useCallback(async () => {
    if (countdown > 0) return;
    setError('');
    setOtp(Array(OTP_LENGTH).fill(''));
    setCountdown(RESEND_SECONDS);
    await signInWithOtp(phone);
    inputRefs.current[0]?.focus();
  }, [countdown, phone, signInWithOtp]);

  const handleSubmit = useCallback(() => {
    const code = otp.join('');
    if (code.length === OTP_LENGTH) {
      handleVerify(code);
    }
  }, [otp, handleVerify]);

  const isComplete = otp.every((d) => d !== '');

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
            <HeadlineText>X\u00e1c minh OTP</HeadlineText>
            <BodyText className="mt-2 text-on-surface-variant">
              Nh\u1eadp m\u00e3 6 s\u1ed1 \u0111\u00e3 g\u1eedi \u0111\u1ebfn {phone}
            </BodyText>
          </Animated.View>

          {/* OTP boxes */}
          <Animated.View
            entering={FadeInDown.duration(500).delay(250)}
            className="mt-10 flex-row justify-center gap-3"
          >
            {Array.from({ length: OTP_LENGTH }).map((_, index) => (
              <TextInput
                key={index}
                ref={(ref) => {
                  inputRefs.current[index] = ref;
                }}
                value={otp[index]}
                onChangeText={(text) => handleChange(text, index)}
                onKeyPress={({ nativeEvent }) =>
                  handleKeyPress(nativeEvent.key, index)
                }
                keyboardType="number-pad"
                maxLength={1}
                selectTextOnFocus
                className={`h-14 w-14 rounded-xl text-center font-lexend-semibold text-title-lg text-on-surface ${
                  error
                    ? 'border-2 border-error bg-surface-container-low'
                    : otp[index]
                      ? 'border-2 border-primary bg-surface-container-low'
                      : 'bg-surface-container-low'
                }`}
              />
            ))}
          </Animated.View>

          {/* Error */}
          {error ? (
            <Animated.View entering={FadeInDown.duration(300)} className="mt-4">
              <BodyText className="text-center text-error">{error}</BodyText>
            </Animated.View>
          ) : null}

          {/* Loading */}
          {loading ? (
            <View className="mt-6 items-center">
              <ActivityIndicator size="large" color="#0056D2" />
              <BodyText className="mt-2 text-on-surface-variant">
                \u0110ang x\u00e1c minh...
              </BodyText>
            </View>
          ) : null}

          {/* Resend */}
          <Animated.View
            entering={FadeInDown.duration(500).delay(400)}
            className="mt-8 items-center"
          >
            {countdown > 0 ? (
              <BodyText className="text-on-surface-variant">
                G\u1eedi l\u1ea1i m\u00e3 sau {countdown}s
              </BodyText>
            ) : (
              <Pressable
                onPress={handleResend}
                className="min-h-[48px] items-center justify-center"
              >
                <LabelText className="text-primary">G\u1eedi l\u1ea1i m\u00e3</LabelText>
              </Pressable>
            )}
          </Animated.View>
        </View>

        {/* Bottom button */}
        <Animated.View
          entering={FadeInDown.duration(500).delay(500)}
          className="px-6 pb-4"
        >
          <Button
            title="X\u00e1c nh\u1eadn"
            onPress={handleSubmit}
            loading={loading}
            disabled={!isComplete}
            className="w-full"
          />
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}
