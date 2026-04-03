import React from 'react';
import { View, Text } from 'react-native';
import { Image } from 'expo-image';

type AvatarSize = 'sm' | 'md' | 'lg';

interface AvatarProps {
  uri?: string | null;
  name?: string;
  size?: AvatarSize;
  className?: string;
}

const sizeClasses: Record<AvatarSize, { container: string; text: string; pixels: number }> = {
  sm: { container: 'h-10 w-10', text: 'text-label-md', pixels: 40 },
  md: { container: 'h-14 w-14', text: 'text-title-sm', pixels: 56 },
  lg: { container: 'h-20 w-20', text: 'text-title-lg', pixels: 80 },
};

const BLURHASH = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4';

function getInitials(name?: string): string {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name[0].toUpperCase();
}

export function Avatar({ uri, name, size = 'md', className = '' }: AvatarProps) {
  const config = sizeClasses[size];

  if (uri) {
    return (
      <Image
        source={{ uri }}
        placeholder={{ blurhash: BLURHASH }}
        transition={200}
        style={{ width: config.pixels, height: config.pixels, borderRadius: 9999 }}
        className={`${config.container} rounded-full ${className}`}
      />
    );
  }

  return (
    <View
      className={`${config.container} items-center justify-center rounded-full bg-primary-container ${className}`}
    >
      <Text className={`font-lexend-semibold ${config.text} text-primary-on-container`}>
        {getInitials(name)}
      </Text>
    </View>
  );
}
