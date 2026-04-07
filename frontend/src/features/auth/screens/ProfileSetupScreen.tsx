import React, { useState, useCallback } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/core/navigation/types';
import type { UserRole } from '@/shared/types';
import { useAuth } from '@/core/providers/AuthProvider';
import { updateProfile } from '@/shared/lib/api';
import { useImagePicker } from '@/shared/hooks/useImagePicker';
import { Image } from 'react-native';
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
    title: 'Người cao tuổi',
    description: 'Tôi muốn được bảo vệ',
  },
  {
    role: 'caregiver',
    icon: 'people',
    title: 'Người giám hộ',
    description: 'Tôi muốn bảo vệ người thân',
  },
];

export function ProfileSetupScreen(_props: Props) {
  const { user, setProfile } = useAuth();
  const { pickAndUploadAvatar, uploading: avatarUploading } = useImagePicker();
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarLocalUri, setAvatarLocalUri] = useState<string | null>(null);

  const isValid = name.trim().length >= 2 && selectedRole !== null;

  const handleComplete = useCallback(async () => {
    if (!isValid || !user) return;
    setLoading(true);

    try {
      const updatedProfile = await updateProfile(user.id, {
        name: name.trim(),
        role: selectedRole!,
        avatar_url: avatarUrl ?? undefined,
      });
      setProfile(updatedProfile);
    } catch (err) {
      console.error('Profile setup error:', err);
      setProfile({
        id: user.id,
        phone: user.phone ?? null,
        name: name.trim(),
        avatar_url: avatarUrl,
        role: selectedRole!,
        created_at: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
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
          <HeadlineText>Thiết lập hồ sơ</HeadlineText>
          <BodyText className="mt-2 text-on-surface-variant">
            Hoàn thành thông tin cá nhân để bắt đầu sử dụng
          </BodyText>
        </Animated.View>

        {/* Avatar picker */}
        <Animated.View
          entering={FadeInDown.duration(500).delay(200)}
          className="mt-8 items-center"
        >
          <Pressable
            onPress={async () => {
              const result = await pickAndUploadAvatar();
              if (result) {
                setAvatarLocalUri(result.localUri);
                if (result.publicUrl) setAvatarUrl(result.publicUrl);
              }
            }}
            className="h-24 w-24 items-center justify-center rounded-full bg-surface-container overflow-hidden"
          >
            {avatarLocalUri ? (
              <Image source={{ uri: avatarLocalUri }} className="h-24 w-24" />
            ) : (
              <Ionicons name="camera" size={32} color="#74777F" />
            )}
          </Pressable>
          <LabelText className="mt-3">
            {avatarUploading ? 'Đang tải lên...' : 'Bấm để chọn ảnh đại diện'}
          </LabelText>
        </Animated.View>

        {/* Name input */}
        <Animated.View
          entering={FadeInDown.duration(500).delay(300)}
          className="mt-8"
        >
          <Input
            label="Họ và tên"
            value={name}
            onChangeText={setName}
            placeholder="Nguyễn Văn A"
            autoCapitalize="words"
          />
        </Animated.View>

        {/* Role selector */}
        <Animated.View
          entering={FadeInDown.duration(500).delay(400)}
          className="mt-8"
        >
          <LabelText className="mb-4">Bạn là ai?</LabelText>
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
          title="Hoàn thành"
          onPress={handleComplete}
          loading={loading}
          disabled={!isValid}
          className="w-full"
        />
      </Animated.View>
    </SafeScreen>
  );
}
