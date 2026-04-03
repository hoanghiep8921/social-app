import React from 'react';
import { View, Pressable } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/core/navigation/types';
import {
  SafeScreen,
  DisplayText,
  BodyText,
  TitleText,
  LabelText,
  Button,
} from '@/shared/ui';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

const FEATURES = [
  {
    icon: 'shield-checkmark' as const,
    label: 'Ph\u00e1t hi\u1ec7n tin nh\u1eafn l\u1eeba \u0111\u1ea3o',
  },
  {
    icon: 'eye' as const,
    label: 'Gi\u00e1m s\u00e1t li\u00ean k\u1ebft nguy hi\u1ec3m',
  },
  {
    icon: 'notifications' as const,
    label: 'C\u1ea3nh b\u00e1o ng\u01b0\u1eddi th\u00e2n k\u1ecbp th\u1eddi',
  },
] as const;

export function WelcomeScreen({ navigation }: Props) {
  return (
    <SafeScreen edges={['top', 'bottom']} className="px-6">
      <View className="flex-1 items-center justify-center">
        {/* Logo */}
        <Animated.View
          entering={FadeInDown.duration(600).delay(100)}
          className="mb-6 h-28 w-28 items-center justify-center rounded-full bg-primary"
        >
          <Ionicons name="shield-checkmark" size={56} color="#FFFFFF" />
        </Animated.View>

        {/* App name */}
        <Animated.View entering={FadeInDown.duration(600).delay(200)}>
          <DisplayText className="text-center text-primary">
            Guardian
          </DisplayText>
        </Animated.View>

        {/* Tagline */}
        <Animated.View
          entering={FadeInDown.duration(600).delay(300)}
          className="mt-3 px-4"
        >
          <BodyText className="text-center text-on-surface-variant">
            B\u1ea3o v\u1ec7 ng\u01b0\u1eddi th\u00e2n c\u1ee7a b\u1ea1n kh\u1ecfi l\u1eeba \u0111\u1ea3o tr\u1ef1c tuy\u1ebfn
          </BodyText>
        </Animated.View>

        {/* Feature highlights */}
        <Animated.View
          entering={FadeInDown.duration(600).delay(450)}
          className="mt-10 w-full gap-5"
        >
          {FEATURES.map((feature) => (
            <View
              key={feature.icon}
              className="flex-row items-center gap-4"
            >
              <View className="h-12 w-12 items-center justify-center rounded-full bg-primary-container">
                <Ionicons
                  name={feature.icon}
                  size={24}
                  color="#0056D2"
                />
              </View>
              <TitleText className="flex-1 text-on-surface">
                {feature.label}
              </TitleText>
            </View>
          ))}
        </Animated.View>
      </View>

      {/* Bottom CTA */}
      <Animated.View
        entering={FadeInDown.duration(600).delay(600)}
        className="pb-4"
      >
        <Button
          title="B\u1eaft \u0111\u1ea7u"
          onPress={() => navigation.navigate('PhoneInput')}
          className="w-full"
        />
        <Pressable
          onPress={() => navigation.navigate('PhoneInput')}
          className="mt-4 min-h-[48px] items-center justify-center"
        >
          <LabelText className="text-primary">
            \u0110\u00e3 c\u00f3 t\u00e0i kho\u1ea3n? \u0110\u0103ng nh\u1eadp
          </LabelText>
        </Pressable>
      </Animated.View>
    </SafeScreen>
  );
}
