import React, { useCallback, useEffect } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeScreen, HeadlineText, BodyText, Button } from '@/shared/ui';

interface BiometricLockScreenProps {
  biometricType: string;
  onAuthenticate: () => Promise<boolean>;
  onSkip: () => void;
}

export function BiometricLockScreen({ biometricType, onAuthenticate, onSkip }: BiometricLockScreenProps) {
  // Auto-trigger on mount
  useEffect(() => {
    onAuthenticate();
  }, []);

  const handleRetry = useCallback(async () => {
    await onAuthenticate();
  }, [onAuthenticate]);

  return (
    <SafeScreen edges={['top', 'bottom']}>
      <View className="flex-1 items-center justify-center px-8">
        <Animated.View entering={FadeIn.duration(500)} className="items-center">
          <View className="mb-6 h-24 w-24 items-center justify-center rounded-3xl bg-primary">
            <Ionicons
              name={biometricType === 'Face ID' ? 'scan-outline' : 'finger-print-outline'}
              size={48}
              color="#FFFFFF"
            />
          </View>

          <HeadlineText className="text-center">
            Đăng nhập bằng {biometricType}
          </HeadlineText>

          <BodyText className="mt-3 text-center text-on-surface-variant">
            Xác thực để truy cập ứng dụng Guardian
          </BodyText>

          <View className="mt-10 w-full gap-3">
            <Button
              title={`Dùng ${biometricType}`}
              onPress={handleRetry}
              icon={
                <Ionicons
                  name={biometricType === 'Face ID' ? 'scan' : 'finger-print'}
                  size={18}
                  color="#FFFFFF"
                />
              }
            />
            <Button
              title="Bỏ qua"
              onPress={onSkip}
              variant="outline"
            />
          </View>
        </Animated.View>
      </View>
    </SafeScreen>
  );
}
