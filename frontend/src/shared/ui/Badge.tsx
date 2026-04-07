import React from 'react';
import { View, Text } from 'react-native';
import type { RiskLevel } from '@/shared/types';

interface BadgeProps {
  level: RiskLevel;
  className?: string;
}

const levelConfig: Record<RiskLevel, { bg: string; text: string; label: string }> = {
  safe: {
    bg: 'bg-secondary-container',
    text: 'text-secondary-on-container',
    label: 'An toan',
  },
  low: {
    bg: 'bg-primary-container',
    text: 'text-primary-on-container',
    label: 'Thap',
  },
  medium: {
    bg: 'bg-tertiary-container',
    text: 'text-tertiary-on-container',
    label: 'Trung binh',
  },
  high: {
    bg: 'bg-error-container',
    text: 'text-error-on-container',
    label: 'Cao',
  },
  critical: {
    bg: 'bg-error',
    text: 'text-white',
    label: 'Nguy hiem',
  },
};

export function Badge({ level, className = '' }: BadgeProps) {
  const config = levelConfig[level];

  return (
    <View
      className={`items-center justify-center rounded-full px-3 py-1 ${config.bg} ${className}`}
    >
      <Text className={`font-lexend-semibold text-label-sm ${config.text}`}>
        {config.label}
      </Text>
    </View>
  );
}
