import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
  interpolate,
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
  const shimmerTranslate = useSharedValue(-1);

  useEffect(() => {
    shimmerTranslate.set(
      withRepeat(
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        -1,
        false,
      ),
    );
  }, [shimmerTranslate]);

  const shimmerStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      shimmerTranslate.get(),
      [-1, -0.5, 0, 0.5, 1],
      [0.3, 0.5, 0.7, 0.5, 0.3],
    );
    return { opacity };
  });

  return (
    <View
      style={[
        {
          width: typeof width === 'number' ? width : undefined,
          height,
          borderRadius,
          overflow: 'hidden',
        },
      ]}
      className={`${typeof width === 'string' ? 'w-full' : ''} ${className}`}
    >
      <Animated.View
        style={[
          shimmerStyle,
          {
            width: '100%',
            height: '100%',
            borderRadius,
          },
        ]}
        className="bg-surface-container-high"
      />
    </View>
  );
}

export function SkeletonCard({ className = '' }: { className?: string }) {
  return (
    <View className={`rounded-2xl bg-surface-container-lowest p-6 ${className}`}>
      <View className="mb-4 flex-row items-center">
        <LoadingSkeleton width={48} height={48} borderRadius={9999} />
        <View className="ml-3 flex-1">
          <LoadingSkeleton height={18} className="mb-2" />
          <LoadingSkeleton width={120} height={14} />
        </View>
      </View>
      <LoadingSkeleton height={16} className="mb-2" />
      <LoadingSkeleton width={200} height={16} className="mb-3" />
      <LoadingSkeleton height={160} borderRadius={16} />
    </View>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <View className="gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </View>
  );
}
