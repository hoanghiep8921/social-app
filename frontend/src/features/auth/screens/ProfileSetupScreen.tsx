import React, { useState, useCallback } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/core/navigation/types';
import type { UserRole } from '@/shared/types';
import { useAuth } from '@/core/providers/AuthProvider';
import {
  SafeScreen,
  HeadlineText,
  BodyText,
  TitleText,
  LabelText,
  Input,
  Card,
  Button,
} from '@/shared/ui';

type Props = NativeStackScreenProps<AuthStackParamList, 'ProfileSetup'>;

interface RoleOption {
  role: UserRole;
  icon: 'shield-checkmark' | 'people';
  title: string;
  description: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    role: 'elder',
    icon: 'shield-checkmark',
    title: 'Ng\u01b0\u1eddi cao tu\u1ed5i',
    description: 'T\u00f4i mu\u1ed1n \u0111\u01b0\u1ee3c b\u1ea3o v\u1ec7',
  },
  {
    role: 'caregiver',
    icon: 'people',
    title: 'Ng\u01b0\u1eddi gi\u00e1m h\u1ed9',
    description: 'T\u00f4i mu\u1ed1n b\u1ea3o v\u1ec7 ng\u01b0\u1eddi th\u00e2n',
  },
];

export function ProfileSetupScreen({ navigation }: Props) {
  const { user, setProfile } = useAuth();
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(false);

  const isValid = name.trim().length >= 2 && selectedRole !== null;

  const handleComplete = useCallback(async () => {
    if (!isValid || !user) return;
    setLoading(true);

    // For demo: create profile locally and log
    const profile = {
      id: user.id,
      phone: user.phone ?? null,
      name: name.trim(),
      avatar_url: null,
      role: selectedRole!,
      created_at: new Date().toISOString(),
    };

    console.log('Profile created:', profile);
    setProfile(profile);
    setLoading(false);

    // Navigation will be handled by RootNavigator detecting the profile
  }, [isValid, user, name, selectedRole, setProfile]);

  const handleSelectRole = useCallback((role: UserRole) => {
    setSelectedRole(role);
  }, []);

  return (
    <SafeScreen edges={['top', 'bottom']}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-6 pb-6 pt-6"
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View entering={FadeInDown.duration(500).delay(100)}>
          <HeadlineText>Thi\u1ebft l\u1eadp h\u1ed3 s\u01a1</HeadlineText>
          <BodyText className="mt-2 text-on-surface-variant">
            Ho\u00e0n th\u00e0nh th\u00f4ng tin c\u00e1 nh\u00e2n \u0111\u1ec3 b\u1eaft \u0111\u1ea7u s\u1eed d\u1ee5ng
          </BodyText>
        </Animated.View>

        {/* Avatar placeholder */}
        <Animated.View
          entering={FadeInDown.duration(500).delay(200)}
          className="mt-8 items-center"
        >
          <Pressable className="h-24 w-24 items-center justify-center rounded-full bg-surface-container">
            <Ionicons name="camera" size={32} color="#74777F" />
          </Pressable>
          <LabelText className="mt-3">Th\u00eam \u1ea3nh \u0111\u1ea1i di\u1ec7n</LabelText>
        </Animated.View>

        {/* Name input */}
        <Animated.View
          entering={FadeInDown.duration(500).delay(300)}
          className="mt-8"
        >
          <Input
            label="H\u1ecd v\u00e0 t\u00ean"
            value={name}
            onChangeText={setName}
            placeholder="Nguy\u1ec5n V\u0103n A"
            autoCapitalize="words"
          />
        </Animated.View>

        {/* Role selector */}
        <Animated.View
          entering={FadeInDown.duration(500).delay(400)}
          className="mt-8"
        >
          <LabelText className="mb-4">B\u1ea1n l\u00e0 ai?</LabelText>
          <View className="gap-4">
            {ROLE_OPTIONS.map((option) => {
              const isSelected = selectedRole === option.role;
              return (
                <Pressable
                  key={option.role}
                  onPress={() => handleSelectRole(option.role)}
                >
                  <Card
                    variant={isSelected ? 'filled' : 'outlined'}
                    className={
                      isSelected
                        ? 'border-2 border-primary bg-primary-container'
                        : ''
                    }
                  >
                    <View className="flex-row items-center gap-4">
                      <View
                        className={`h-14 w-14 items-center justify-center rounded-full ${
                          isSelected
                            ? 'bg-primary'
                            : 'bg-surface-container-low'
                        }`}
                      >
                        <Ionicons
                          name={option.icon}
                          size={28}
                          color={isSelected ? '#FFFFFF' : '#0056D2'}
                        />
                      </View>
                      <View className="flex-1">
                        <TitleText
                          className={isSelected ? 'text-primary' : ''}
                        >
                          {option.title}
                        </TitleText>
                        <BodyText className="mt-1 text-on-surface-variant">
                          {option.description}
                        </BodyText>
                      </View>
                      {isSelected ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={28}
                          color="#0056D2"
                        />
                      ) : null}
                    </View>
                  </Card>
                </Pressable>
              );
            })}
          </View>
        </Animated.View>
      </ScrollView>

      {/* Bottom button */}
      <Animated.View
        entering={FadeInDown.duration(500).delay(500)}
        className="px-6 pb-4"
      >
        <Button
          title="Ho\u00e0n th\u00e0nh"
          onPress={handleComplete}
          loading={loading}
          disabled={!isValid}
          className="w-full"
        />
      </Animated.View>
    </SafeScreen>
  );
}
