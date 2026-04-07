import React, { useCallback } from 'react';
import { View, Text, ScrollView, Pressable, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import {
  SafeScreen,
  HeadlineText,
  TitleText,
  BodyText,
  LabelText,
  Card,
  Avatar,
  Badge,
  Button,
} from '@/shared/ui';
import { useAuth } from '@/core/providers/AuthProvider';
import { getProfile, getFriendshipStatus } from '@/shared/lib/api';
import { supabase } from '@/shared/lib/supabase';
import { useSendFriendRequest } from '@/entities/friendship/hooks';
import type { AppStackParamList } from '@/core/navigation/types';
import type { RiskLevel } from '@/shared/types';

type Props = NativeStackScreenProps<AppStackParamList, 'UserProfile'>;

export function UserProfileScreen({ route }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { user } = useAuth();
  const { userId } = route.params;

  const { data: profile, isLoading } = useQuery({
    queryKey: ['user-profile', userId],
    queryFn: () => getProfile(userId),
  });

  // User's posts (RLS will auto-filter by visibility)
  const { data: userPosts } = useQuery({
    queryKey: ['user-posts', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('*, author:profiles!posts_user_id_fkey(id, name, avatar_url, role)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(10);
      if (error) throw error;
      return data;
    },
  });

  const { data: friendship, refetch: refetchFriendship } = useQuery({
    queryKey: ['friendship-status', userId],
    queryFn: () => getFriendshipStatus(userId),
  });

  const sendRequest = useSendFriendRequest();

  const handleAddFriend = useCallback(() => {
    sendRequest.mutate(userId, {
      onSuccess: () => {
        refetchFriendship();
        Alert.alert('Đã gửi', 'Đã gửi lời mời kết bạn');
      },
    });
  }, [userId, sendRequest, refetchFriendship]);

  if (isLoading) {
    return (
      <SafeScreen edges={['bottom']}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#0056D2" />
        </View>
      </SafeScreen>
    );
  }

  const isMe = user?.id === userId;
  const friendStatus = friendship?.status ?? null;
  const isFriend = friendStatus === 'accepted';
  const isPending = friendStatus === 'pending';

  return (
    <SafeScreen edges={['bottom']}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <Animated.View entering={FadeInDown.duration(500)} className="items-center px-5 pt-8 pb-6">
          <Avatar name={profile?.name ?? ''} size="lg" uri={profile?.avatar_url} />
          <HeadlineText className="mt-4">{profile?.name ?? 'Ẩn danh'}</HeadlineText>
          <View className="mt-2 rounded-full bg-primary-container px-4 py-1">
            <Text className="font-lexend-medium text-label-md text-primary">
              {profile?.role === 'elder' ? 'Người cao tuổi' : 'Người giám hộ'}
            </Text>
          </View>
        </Animated.View>

        {/* Action Buttons */}
        {!isMe ? (
          <Animated.View entering={FadeInDown.delay(100).duration(500)} className="px-5 mb-6">
            {isFriend ? (
              <View className="flex-row items-center justify-center rounded-2xl bg-secondary-container py-3">
                <Ionicons name="checkmark-circle" size={20} color="#1B6D24" />
                <Text className="ml-2 font-lexend-semibold text-label-lg text-secondary">Đã là bạn bè</Text>
              </View>
            ) : isPending ? (
              <View className="flex-row items-center justify-center rounded-2xl bg-tertiary-container py-3">
                <Ionicons name="time" size={20} color="#845500" />
                <Text className="ml-2 font-lexend-semibold text-label-lg text-tertiary">Đã gửi lời mời</Text>
              </View>
            ) : (
              <Button
                title="Kết bạn"
                onPress={handleAddFriend}
                loading={sendRequest.isPending}
                icon={<Ionicons name="person-add" size={18} color="#FFFFFF" />}
              />
            )}
          </Animated.View>
        ) : null}

        {/* Info Cards */}
        <Animated.View entering={FadeInDown.delay(200).duration(500)} className="px-5">
          <TitleText className="mb-3">Thông tin</TitleText>
          <Card variant="outlined" className="mb-3">
            <View className="flex-row items-center py-2">
              <Ionicons name="mail-outline" size={20} color="#44464F" />
              <BodyText className="ml-3">{profile?.phone ?? 'Chưa có email'}</BodyText>
            </View>
          </Card>
          <Card variant="outlined" className="mb-3">
            <View className="flex-row items-center py-2">
              <Ionicons name="calendar-outline" size={20} color="#44464F" />
              <BodyText className="ml-3">
                Tham gia: {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('vi-VN') : ''}
              </BodyText>
            </View>
          </Card>
          <Card variant="outlined" className="mb-3">
            <View className="flex-row items-center py-2">
              <Ionicons name="shield-outline" size={20} color="#44464F" />
              <BodyText className="ml-3">
                Vai trò: {profile?.role === 'elder' ? 'Người cao tuổi' : 'Người giám hộ'}
              </BodyText>
            </View>
          </Card>
        </Animated.View>

        {/* User's Posts */}
        <Animated.View entering={FadeInDown.delay(300).duration(500)} className="px-5 mt-4 pb-8">
          <TitleText className="mb-3">Bài viết</TitleText>
          {userPosts && userPosts.length > 0 ? (
            userPosts.map((post: any) => (
              <Card key={post.id} variant="elevated" className="mb-3">
                {/* Content */}
                <BodyText className="leading-6">{post.content}</BodyText>

                {/* Image */}
                {post.image_url ? (
                  <View className="mt-3 overflow-hidden rounded-2xl">
                    <Image
                      source={{ uri: post.image_url }}
                      style={{ width: '100%', height: 180 }}
                      contentFit="cover"
                      transition={200}
                    />
                  </View>
                ) : null}

                {/* Risk badge */}
                {post.risk_level && post.risk_level !== 'safe' && post.risk_level !== 'low' ? (
                  <View className="mt-2 flex-row items-center rounded-lg bg-error-container px-3 py-1.5">
                    <Ionicons name="warning" size={14} color="#BA1A1A" />
                    <Text className="ml-1.5 font-lexend-medium text-label-sm text-error">
                      AI: {post.risk_level === 'critical' ? 'Rất nguy hiểm' : post.risk_level === 'high' ? 'Nguy hiểm' : 'Đáng ngờ'}
                    </Text>
                  </View>
                ) : null}

                {/* Meta */}
                <View className="mt-3 flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <Ionicons
                      name={post.visibility === 'public' ? 'globe-outline' : post.visibility === 'friends' ? 'people-outline' : 'lock-closed-outline'}
                      size={12}
                      color="#74777F"
                    />
                    <Text className="ml-1 font-lexend-regular text-label-sm text-outline">
                      {post.visibility === 'public' ? 'Công khai' : post.visibility === 'friends' ? 'Bạn bè' : 'Riêng tư'}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-3">
                    {post.likes_count > 0 ? (
                      <View className="flex-row items-center">
                        <Ionicons name="heart" size={14} color="#BA1A1A" />
                        <Text className="ml-1 font-lexend-regular text-label-sm text-outline">{post.likes_count}</Text>
                      </View>
                    ) : null}
                    {post.comments_count > 0 ? (
                      <View className="flex-row items-center">
                        <Ionicons name="chatbubble" size={14} color="#0056D2" />
                        <Text className="ml-1 font-lexend-regular text-label-sm text-outline">{post.comments_count}</Text>
                      </View>
                    ) : null}
                  </View>
                </View>

                {/* Analyze button */}
                <Pressable
                  onPress={() => navigation.navigate('PostAnalysis', {
                    postId: post.id,
                    content: post.content,
                    imageUrl: post.image_url ?? undefined,
                    authorName: profile?.name ?? undefined,
                  })}
                  className="mt-3 min-h-[40px] flex-row items-center justify-center rounded-xl border border-primary/30 bg-primary-container/30"
                >
                  <Ionicons name="analytics" size={16} color="#0056D2" />
                  <Text className="ml-2 font-lexend-medium text-label-md text-primary">Kiểm tra chi tiết</Text>
                </Pressable>
              </Card>
            ))
          ) : (
            <View className="items-center py-8">
              <Ionicons name="document-text-outline" size={32} color="#74777F" />
              <BodyText className="mt-2 text-on-surface-variant">Chưa có bài viết nào</BodyText>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </SafeScreen>
  );
}
