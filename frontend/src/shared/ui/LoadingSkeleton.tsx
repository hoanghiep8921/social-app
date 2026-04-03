import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface LoadingSkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  className?: string;
}

export function LoadingSkeleton({
  width = '100%',
  height = 20,
  borderRadius = 8,
  className = '',
}: LoadingSkeletonProps) {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.set(
      withRepeat(
        withTiming(0.7, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      ),
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
  }));

  return (
    <Animated.View
      style={[
        animatedStyle,
        {
          width: typeof width === 'number' ? width : undefined,
          height,
          borderRadius,
        },
      ]}
      className={`bg-surface-container-high ${typeof width === 'string' ? 'w-full' : ''} ${className}`}
    />
  );
}

export function SkeletonCard({ className = '' }: { className?: string }) {
  return (
    <View className={`rounded-lg bg-surface-container-lowest p-6 ${className}`}>
      <View className="mb-4 flex-row items-center">
        <LoadingSkeleton width={48} height={48} borderRadius={9999} />
        <View className="ml-3 flex-1">
          <LoadingSkeleton height={18} className="mb-2" />
          <LoadingSkeleton width={120} height={14} />
        </View>
      </View>
      <LoadingSkeleton height={16} className="mb-2" />
      <LoadingSkeleton width={200} height={16} />
    </View>
  );
}
