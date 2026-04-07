import React, { useState } from 'react';
import { TextInput, View, Text, type TextInputProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const AnimatedView = Animated.createAnimatedComponent(View);

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerClassName?: string;
}

export function Input({
  label,
  error,
  containerClassName = '',
  className = '',
  onFocus,
  onBlur,
  ...props
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const borderScale = useSharedValue(0);

  const animatedBorderStyle = useAnimatedStyle(() => ({
    opacity: borderScale.get(),
    transform: [{ scaleX: borderScale.get() }],
  }));

  const handleFocus = (e: Parameters<NonNullable<TextInputProps['onFocus']>>[0]) => {
    setIsFocused(true);
    borderScale.set(withTiming(1, { duration: 200 }));
    onFocus?.(e);
  };

  const handleBlur = (e: Parameters<NonNullable<TextInputProps['onBlur']>>[0]) => {
    setIsFocused(false);
    borderScale.set(withTiming(0, { duration: 200 }));
    onBlur?.(e);
  };

  return (
    <View className={`${containerClassName}`}>
      {label ? (
        <Text
          className={`mb-2 font-lexend-medium text-label-lg ${
            error
              ? 'text-error'
              : isFocused
                ? 'text-primary'
                : 'text-on-surface-variant'
          }`}
        >
          {label}
        </Text>
      ) : null}
      <View className="relative">
        <TextInput
          className={`min-h-[56px] rounded-xl bg-surface-container-low px-4 font-lexend-regular text-body-md text-on-surface ${
            error ? 'border border-error' : ''
          } ${className}`}
          placeholderTextColor="#74777F"
          returnKeyType="done"
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />
        <AnimatedView
          style={animatedBorderStyle}
          className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-primary"
        />
      </View>
      {error ? (
        <Text className="mt-1 font-lexend-regular text-body-sm text-error">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
