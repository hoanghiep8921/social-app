import React from 'react';
import { Pressable, View, type ViewProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface CardProps extends ViewProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'filled' | 'outlined';
  className?: string;
  onPress?: () => void;
  animated?: boolean;
}

const variantClasses = {
  elevated: 'bg-surface-container-lowest shadow-sm',
  filled: 'bg-surface-container',
  outlined: 'bg-surface-container-lowest border border-outline-variant',
} as const;

export function Card({
  children,
  variant = 'elevated',
  className = '',
  onPress,
  animated = false,
  ...props
}: CardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const handlePressIn = () => {
    scale.set(withSpring(0.97, { damping: 15, stiffness: 400 }));
  };

  const handlePressOut = () => {
    scale.set(withSpring(1, { damping: 12, stiffness: 300 }));
  };

  if (onPress || animated) {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={animatedStyle}
        className={`rounded-2xl p-6 ${variantClasses[variant]} ${className}`}
        {...props}
      >
        {children}
      </AnimatedPressable>
    );
  }

  return (
    <View
      className={`rounded-2xl p-6 ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </View>
  );
}
