import React from 'react';
import { View, type ViewProps } from 'react-native';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'filled' | 'outlined';
  className?: string;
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
  ...props
}: CardProps) {
  return (
    <View
      className={`rounded-lg p-6 ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </View>
  );
}
