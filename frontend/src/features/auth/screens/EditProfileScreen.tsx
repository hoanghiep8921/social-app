import React, { useState, useCallback } from 'react';
import { View, ScrollView, Pressable, Alert, Image, Text, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import {
  SafeScreen,
  BodyText,
  LabelText,
  Input,
  Button,
  Avatar,
} from '@/shared/ui';
import { useAuth } from '@/core/providers/AuthProvider';
import { updateProfile } from '@/shared/lib/api';
import { useImagePicker } from '@/shared/hooks/useImagePicker';

function calculateAge(dob: Date): number {
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

function getRoleFromAge(age: number): 'elder' | 'caregiver' {
  return age >= 60 ? 'elder' : 'caregiver';
}

function getRoleLabel(role: string, age: number | null): string {
  if (role === 'elder') return `Người cao tuổi${age !== null ? ` (${age} tuổi)` : ''}`;
  return `Người giám hộ${age !== null ? ` (${age} tuổi)` : ''}`;
}

export function EditProfileScreen() {
  const navigation = useNavigation();
  const { user, profile, setProfile } = useAuth();
  const { pickAndUploadAvatar, uploading } = useImagePicker();

  const [name, setName] = useState(profile?.name ?? '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? null);
  const [avatarLocalUri, setAvatarLocalUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Date of birth
  const existingDob = (profile as any)?.date_of_birth
    ? new Date((profile as any).date_of_birth)
    : null;
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(existingDob);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const age = dateOfBirth ? calculateAge(dateOfBirth) : null;
  const autoRole = age !== null ? getRoleFromAge(age) : profile?.role ?? 'elder';

  const handlePickAvatar = useCallback(async () => {
    const result = await pickAndUploadAvatar();
    if (result) {
      setAvatarLocalUri(result.localUri);
      if (result.publicUrl) setAvatarUrl(result.publicUrl);
    }
  }, [pickAndUploadAvatar]);

  const handleDateChange = useCallback((_event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (selectedDate) setDateOfBirth(selectedDate);
  }, []);

  const handleSave = useCallback(async () => {
    if (!profile) return;
    if (!name.trim()) {
      Alert.alert('Lỗi', 'Tên không được để trống');
      return;
    }

    setSaving(true);
    try {
      const updates: Record<string, unknown> = {
        name: name.trim(),
        avatar_url: avatarUrl ?? undefined,
        role: autoRole,
      };
      if (dateOfBirth) {
        updates.date_of_birth = dateOfBirth.toISOString().split('T')[0]; // YYYY-MM-DD
      }

      const updated = await updateProfile(profile.id, updates as any);
      setProfile({ ...updated, role: autoRole } as any);
      Alert.alert('Thành công', 'Đã cập nhật hồ sơ', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể cập nhật hồ sơ. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  }, [profile, name, avatarUrl, autoRole, dateOfBirth, setProfile, navigation]);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  return (
    <SafeScreen edges={['bottom']}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pt-6 pb-8"
        keyboardShouldPersistTaps="handled"
      >
        {/* Avatar */}
        <View className="items-center">
          <Pressable
            onPress={handlePickAvatar}
            className="h-28 w-28 items-center justify-center rounded-full bg-surface-container overflow-hidden"
          >
            {avatarLocalUri || avatarUrl ? (
              <Image source={{ uri: avatarLocalUri ?? avatarUrl! }} className="h-28 w-28" />
            ) : (
              <Avatar name={name} size="lg" />
            )}
            <View className="absolute bottom-0 left-0 right-0 items-center bg-black/40 py-1">
              <Ionicons name="camera" size={16} color="#FFFFFF" />
            </View>
          </Pressable>
          <LabelText className="mt-3">
            {uploading ? 'Đang tải lên...' : 'Bấm để đổi ảnh'}
          </LabelText>
        </View>

        {/* Name */}
        <View className="mt-8">
          <Input
            label="Họ và tên"
            value={name}
            onChangeText={setName}
            placeholder="Nguyễn Văn A"
            autoCapitalize="words"
          />
        </View>

        {/* Date of Birth */}
        <View className="mt-4">
          <LabelText className="mb-2">Ngày sinh</LabelText>
          <Pressable
            onPress={() => setShowDatePicker(true)}
            className="min-h-[56px] flex-row items-center rounded-xl bg-surface-container-low px-4"
          >
            <Ionicons name="calendar-outline" size={20} color="#44464F" />
            <BodyText className="ml-3 flex-1">
              {dateOfBirth ? formatDate(dateOfBirth) : 'Chọn ngày sinh'}
            </BodyText>
            {age !== null ? (
              <View className="rounded-full bg-primary-container px-3 py-1">
                <Text className="font-lexend-medium text-label-sm text-primary">{age} tuổi</Text>
              </View>
            ) : null}
          </Pressable>

          {showDatePicker ? (
            <View className="mt-2">
              <DateTimePicker
                value={dateOfBirth ?? new Date(1970, 0, 1)}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                maximumDate={new Date()}
                minimumDate={new Date(1920, 0, 1)}
                locale="vi-VN"
              />
              {Platform.OS === 'ios' ? (
                <View className="flex-row justify-end mt-2">
                  <Pressable
                    onPress={() => setShowDatePicker(false)}
                    className="min-h-[36px] items-center justify-center rounded-lg px-5"
                  >
                    <Text className="font-lexend-medium text-label-lg text-primary">Xong</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>

        {/* Auto-detected Role */}
        <View className="mt-4">
          <LabelText className="mb-2">Vai trò (tự động theo tuổi)</LabelText>
          <View className={`min-h-[56px] flex-row items-center rounded-xl px-4 ${
            autoRole === 'elder' ? 'bg-secondary-container' : 'bg-primary-container'
          }`}>
            <Ionicons
              name={autoRole === 'elder' ? 'shield-checkmark' : 'people'}
              size={20}
              color={autoRole === 'elder' ? '#1B6D24' : '#0056D2'}
            />
            <BodyText className={`ml-3 font-lexend-semibold ${
              autoRole === 'elder' ? 'text-secondary' : 'text-primary'
            }`}>
              {getRoleLabel(autoRole, age)}
            </BodyText>
          </View>
          {age !== null ? (
            <LabelText className="mt-2 text-label-sm text-outline">
              {age >= 60
                ? '≥ 60 tuổi → tự động xếp vào nhóm người cao tuổi cần được bảo vệ'
                : '< 60 tuổi → tự động xếp vào nhóm người giám hộ'}
            </LabelText>
          ) : null}
        </View>

        {/* Email (read only) */}
        <View className="mt-4">
          <LabelText className="mb-2">Email</LabelText>
          <View className="min-h-[48px] justify-center rounded-xl bg-surface-container-low px-4 py-3">
            <BodyText className="text-on-surface-variant">
              {user?.email ?? profile?.phone ?? 'Chưa có email'}
            </BodyText>
          </View>
        </View>
      </ScrollView>

      {/* Save button */}
      <View className="px-5 pb-4">
        <Button
          title="Lưu thay đổi"
          onPress={handleSave}
          loading={saving}
          disabled={!name.trim()}
          icon={<Ionicons name="checkmark" size={18} color="#FFFFFF" />}
        />
      </View>
    </SafeScreen>
  );
}
