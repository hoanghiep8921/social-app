import React, { useState, useCallback } from 'react';
import { View, TextInput, ScrollView, Pressable, Alert, Text, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useNavigation } from '@react-navigation/native';
import {
  SafeScreen,
  BodyText,
  LabelText,
  Button,
  Avatar,
  Card,
  KeyboardDoneBar,
} from '@/shared/ui';
import { useAuth } from '@/core/providers/AuthProvider';
import { useCreatePost } from '@/entities/post/hooks';
import { useImagePicker } from '@/shared/hooks/useImagePicker';

const GROUP_OPTIONS = [
  { id: 'chong-lua-dao', label: 'Chống lừa đảo', icon: 'shield' as const, color: '#BA1A1A' },
  { id: 'an-toan-mang', label: 'An toàn mạng', icon: 'globe' as const, color: '#0056D2' },
  { id: 'kinh-nghiem', label: 'Kinh nghiệm', icon: 'bulb' as const, color: '#845500' },
  { id: 'hoi-dap', label: 'Hỏi đáp', icon: 'help-circle' as const, color: '#1B6D24' },
];

export function CreatePostScreen() {
  const navigation = useNavigation();
  const { profile } = useAuth();
  const createPost = useCreatePost();
  const { pickAndUploadMedia, uploading: imageUploading } = useImagePicker();
  const [content, setContent] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [visibility, setVisibility] = useState<'public' | 'friends' | 'private'>('public');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [localImageUri, setLocalImageUri] = useState<string | null>(null);

  const handlePickImage = useCallback(async (source: 'camera' | 'library') => {
    const result = await pickAndUploadMedia(source);
    if (result) {
      setLocalImageUri(result.uri);
      setImageUrl(result.publicUrl);
    }
  }, [pickAndUploadMedia]);

  const handlePost = useCallback(async () => {
    if (!content.trim()) return;

    try {
      const result = await createPost.mutateAsync({
        content: content.trim(),
        groupTag: selectedGroup ?? undefined,
        imageUrl: imageUrl ?? undefined,
        visibility,
      });

      const ai = result.ai_moderation;
      if (ai && ai.risk_level !== 'safe' && ai.risk_level !== 'low') {
        const levelLabels: Record<string, string> = {
          medium: 'Trung bình',
          high: 'Cao',
          critical: 'Rất cao',
        };
        Alert.alert(
          `⚠️ Cảnh báo rủi ro: ${levelLabels[ai.risk_level] ?? ai.risk_level}`,
          `${ai.explanation}\n\nĐộ tin cậy: ${Math.round(ai.confidence * 100)}%\n\nBài viết vẫn được đăng.`,
          [{ text: 'Đã hiểu', onPress: () => navigation.goBack() }],
        );
      } else {
        const safeMsg = ai
          ? `AI đánh giá: An toàn (${Math.round(ai.confidence * 100)}%)`
          : 'Bài viết đã được đăng!';
        Alert.alert('Thành công', safeMsg, [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch {
      Alert.alert('Lỗi', 'Không thể đăng bài viết. Vui lòng thử lại.');
    }
  }, [content, selectedGroup, imageUrl, createPost, navigation]);

  return (
    <SafeScreen edges={['bottom']}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pt-4 pb-8"
        keyboardShouldPersistTaps="handled"
      >
        {/* Author + Visibility */}
        <View className="mb-5 flex-row items-center">
          <Avatar name={profile?.name ?? ''} size="md" uri={profile?.avatar_url} />
          <View className="ml-3 flex-1">
            <BodyText className="font-lexend-semibold">{profile?.name ?? 'Bạn'}</BodyText>
            <Pressable
              onPress={() => {
                const next = visibility === 'public' ? 'friends' : visibility === 'friends' ? 'private' : 'public';
                setVisibility(next);
              }}
              className="mt-1 flex-row items-center self-start rounded-full bg-surface-container px-3 py-1"
            >
              <Ionicons
                name={visibility === 'public' ? 'globe-outline' : visibility === 'friends' ? 'people-outline' : 'lock-closed-outline'}
                size={14}
                color={visibility === 'public' ? '#0056D2' : visibility === 'friends' ? '#1B6D24' : '#845500'}
              />
              <Text className={`ml-1.5 font-lexend-medium text-label-sm ${
                visibility === 'public' ? 'text-primary' : visibility === 'friends' ? 'text-secondary' : 'text-tertiary'
              }`}>
                {visibility === 'public' ? 'Công khai' : visibility === 'friends' ? 'Bạn bè' : 'Riêng tư'}
              </Text>
              <Ionicons name="chevron-down" size={12} color="#74777F" style={{ marginLeft: 4 }} />
            </Pressable>
          </View>
        </View>

        {/* Group selector */}
        <LabelText className="mb-2">Chủ đề (tùy chọn)</LabelText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-5">
          {GROUP_OPTIONS.map((group) => (
            <Pressable
              key={group.id}
              onPress={() => setSelectedGroup((prev) => (prev === group.id ? null : group.id))}
              className={`mr-2 min-h-[40px] flex-row items-center rounded-full px-4 ${
                selectedGroup === group.id ? 'bg-primary' : 'bg-surface-container'
              }`}
            >
              <Ionicons
                name={group.icon}
                size={16}
                color={selectedGroup === group.id ? '#FFFFFF' : group.color}
              />
              <Text className={`ml-2 font-lexend-medium text-label-md ${
                selectedGroup === group.id ? 'text-white' : 'text-on-surface-variant'
              }`}>
                {group.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Content */}
        <TextInput
          className="min-h-[160px] rounded-2xl bg-surface-container-low px-5 py-4 font-lexend-regular text-body-lg text-on-surface"
          placeholder="Chia sẻ kinh nghiệm bảo vệ người thân..."
          placeholderTextColor="#74777F"
          multiline
          textAlignVertical="top"
          value={content}
          onChangeText={setContent}
          autoFocus
          inputAccessoryViewID="create-post-done"
        />
        <KeyboardDoneBar nativeID="create-post-done" />

        {/* Image preview */}
        {localImageUri ? (
          <View className="mt-4 overflow-hidden rounded-2xl">
            <Image
              source={{ uri: localImageUri }}
              style={{ width: '100%', height: 220 }}
              contentFit="cover"
              transition={200}
            />
            <Pressable
              onPress={() => { setLocalImageUri(null); setImageUrl(null); }}
              className="absolute right-3 top-3 h-9 w-9 items-center justify-center rounded-full bg-black/60"
            >
              <Ionicons name="close" size={20} color="#FFFFFF" />
            </Pressable>
            {imageUploading ? (
              <View className="absolute bottom-0 left-0 right-0 bg-black/50 py-2">
                <LabelText className="text-center text-white">Đang tải ảnh lên...</LabelText>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Media buttons */}
        <View className="mt-4 flex-row gap-3">
          <Pressable
            onPress={() => handlePickImage('camera')}
            className="min-h-[48px] flex-1 flex-row items-center justify-center rounded-2xl bg-primary-container"
          >
            <Ionicons name="camera" size={20} color="#0056D2" />
            <Text className="ml-2 font-lexend-medium text-label-lg text-primary">Chụp ảnh</Text>
          </Pressable>
          <Pressable
            onPress={() => handlePickImage('library')}
            className="min-h-[48px] flex-1 flex-row items-center justify-center rounded-2xl bg-secondary-container"
          >
            <Ionicons name="images" size={20} color="#1B6D24" />
            <Text className="ml-2 font-lexend-medium text-label-lg text-secondary">Thư viện</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Bottom bar */}
      <View className="border-t border-outline-variant px-5 pb-4 pt-2">
        <Button
          title="Đăng bài"
          onPress={handlePost}
          loading={createPost.isPending}
          disabled={!content.trim() || imageUploading}
          icon={<Ionicons name="send" size={18} color="#FFFFFF" />}
        />
      </View>
    </SafeScreen>
  );
}
