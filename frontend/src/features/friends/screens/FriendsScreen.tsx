import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, TextInput, Pressable, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  SafeScreen,
  HeadlineText,
  TitleText,
  BodyText,
  LabelText,
  Card,
  Avatar,
  Button,
  KeyboardDoneBar,
} from '@/shared/ui';
import { useAuth } from '@/core/providers/AuthProvider';
import {
  useSearchUsers,
  useMyFriends,
  usePendingRequests,
  useSendFriendRequest,
  useRespondFriendRequest,
  useRemoveFriend,
} from '@/entities/friendship/hooks';
import type { AppStackParamList } from '@/core/navigation/types';

// ---------- Tab selector ----------

type TabKey = 'friends' | 'requests' | 'search';

const TABS: { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'friends', label: 'Bạn bè', icon: 'people' },
  { key: 'requests', label: 'Lời mời', icon: 'person-add' },
  { key: 'search', label: 'Tìm kiếm', icon: 'search' },
];

// ---------- Friend Card ----------

function FriendCard({ name, avatarUrl, role, onPress, actionLabel, actionIcon, actionColor, onAction, secondaryAction }: {
  name: string;
  avatarUrl?: string | null;
  role?: string;
  onPress?: () => void;
  actionLabel?: string;
  actionIcon?: keyof typeof Ionicons.glyphMap;
  actionColor?: string;
  onAction?: () => void;
  secondaryAction?: { label: string; onPress: () => void };
}) {
  return (
    <Pressable onPress={onPress}>
      <Card variant="outlined" className="mb-3 flex-row items-center px-4 py-4">
        <Avatar name={name} size="md" uri={avatarUrl} />
        <View className="ml-3 flex-1">
          <BodyText className="font-lexend-semibold">{name}</BodyText>
          {role ? (
            <LabelText className="text-label-sm">
              {role === 'elder' ? 'Người cao tuổi' : 'Người giám hộ'}
            </LabelText>
          ) : null}
        </View>
        <View className="flex-row items-center gap-2">
          {secondaryAction ? (
            <Pressable
              onPress={secondaryAction.onPress}
              className="min-h-[36px] items-center justify-center rounded-lg border border-outline-variant px-3"
            >
              <Text className="font-lexend-medium text-label-sm text-on-surface-variant">
                {secondaryAction.label}
              </Text>
            </Pressable>
          ) : null}
          {onAction && actionLabel ? (
            <Pressable
              onPress={onAction}
              className="min-h-[36px] flex-row items-center justify-center rounded-lg px-3"
              style={{ backgroundColor: actionColor ?? '#0056D2' }}
            >
              {actionIcon ? <Ionicons name={actionIcon} size={14} color="#FFFFFF" style={{ marginRight: 4 }} /> : null}
              <Text className="font-lexend-medium text-label-sm text-white">{actionLabel}</Text>
            </Pressable>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
}

// ---------- Main Screen ----------

export function FriendsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>('friends');
  const [searchQuery, setSearchQuery] = useState('');

  // Data
  const { data: friends, isLoading: friendsLoading } = useMyFriends();
  const { data: pendingRequests, isLoading: requestsLoading } = usePendingRequests();
  const { data: searchResults, isLoading: searchLoading } = useSearchUsers(searchQuery);

  // Mutations
  const sendRequest = useSendFriendRequest();
  const respondRequest = useRespondFriendRequest();
  const removeFriend = useRemoveFriend();

  const handleSendRequest = useCallback((receiverId: string, name: string) => {
    Alert.alert('Gửi lời mời', `Gửi lời mời kết bạn đến ${name}?`, [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Gửi',
        onPress: () => {
          sendRequest.mutate(receiverId, {
            onSuccess: () => Alert.alert('Đã gửi', `Đã gửi lời mời kết bạn đến ${name}`),
            onError: (err) => Alert.alert('Lỗi', err.message),
          });
        },
      },
    ]);
  }, [sendRequest]);

  const handleAcceptRequest = useCallback((id: string) => {
    respondRequest.mutate({ id, accept: true });
  }, [respondRequest]);

  const handleRejectRequest = useCallback((id: string) => {
    respondRequest.mutate({ id, accept: false });
  }, [respondRequest]);

  const handleRemoveFriend = useCallback((id: string, name: string) => {
    Alert.alert('Huỷ kết bạn', `Huỷ kết bạn với ${name}?`, [
      { text: 'Huỷ', style: 'cancel' },
      { text: 'Xác nhận', style: 'destructive', onPress: () => removeFriend.mutate(id) },
    ]);
  }, [removeFriend]);

  const pendingCount = pendingRequests?.length ?? 0;

  return (
    <SafeScreen edges={['bottom']}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="pb-8"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View className="px-5 pt-4 pb-3">
          <HeadlineText>Bạn bè</HeadlineText>
        </View>

        {/* Tabs */}
        <View className="flex-row px-5 pb-4">
          {TABS.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              className={`mr-2 min-h-[40px] flex-row items-center justify-center rounded-full px-4 ${
                activeTab === tab.key ? 'bg-primary' : 'bg-surface-container'
              }`}
            >
              <Ionicons
                name={tab.icon}
                size={16}
                color={activeTab === tab.key ? '#FFFFFF' : '#44464F'}
              />
              <Text className={`ml-1.5 font-lexend-medium text-label-md ${
                activeTab === tab.key ? 'text-white' : 'text-on-surface-variant'
              }`}>
                {tab.label}
              </Text>
              {tab.key === 'requests' && pendingCount > 0 ? (
                <View className="ml-1.5 rounded-full bg-error px-1.5 py-0.5">
                  <Text className="font-lexend-bold text-[10px] text-white">{pendingCount}</Text>
                </View>
              ) : null}
            </Pressable>
          ))}
        </View>

        {/* Search Tab */}
        {activeTab === 'search' ? (
          <Animated.View entering={FadeIn.duration(300)} className="px-5">
            <View className="mb-4 flex-row items-center rounded-full bg-surface-container px-4">
              <Ionicons name="search" size={20} color="#74777F" />
              <TextInput
                className="ml-3 flex-1 font-lexend-regular text-body-md text-on-surface py-3"
                placeholder="Tìm theo tên..."
                placeholderTextColor="#74777F"
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
                autoFocus
                inputAccessoryViewID="friends-search-done"
              />
              {searchQuery ? (
                <Pressable onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color="#74777F" />
                </Pressable>
              ) : null}
            </View>
            <KeyboardDoneBar nativeID="friends-search-done" />

            {searchLoading ? (
              <View className="items-center py-8">
                <ActivityIndicator size="small" color="#0056D2" />
              </View>
            ) : searchResults && searchResults.length > 0 ? (
              searchResults.map((person) => (
                <Animated.View key={person.id} entering={FadeInDown.duration(300)}>
                  <FriendCard
                    name={person.name}
                    avatarUrl={person.avatar_url}
                    role={person.role}
                    onPress={() => navigation.navigate('UserProfile', { userId: person.id })}
                    actionLabel="Kết bạn"
                    actionIcon="person-add"
                    onAction={() => handleSendRequest(person.id, person.name)}
                  />
                </Animated.View>
              ))
            ) : searchQuery.length >= 2 ? (
              <View className="items-center py-12">
                <Ionicons name="search-outline" size={40} color="#74777F" />
                <BodyText className="mt-3 text-on-surface-variant">Không tìm thấy người dùng</BodyText>
              </View>
            ) : (
              <View className="items-center py-12">
                <Ionicons name="people-outline" size={40} color="#74777F" />
                <BodyText className="mt-3 text-on-surface-variant">Nhập tên để tìm kiếm</BodyText>
              </View>
            )}
          </Animated.View>
        ) : null}

        {/* Requests Tab */}
        {activeTab === 'requests' ? (
          <Animated.View entering={FadeIn.duration(300)} className="px-5">
            {requestsLoading ? (
              <View className="items-center py-8">
                <ActivityIndicator size="small" color="#0056D2" />
              </View>
            ) : pendingRequests && pendingRequests.length > 0 ? (
              pendingRequests.map((req: any) => (
                <Animated.View key={req.id} entering={FadeInDown.duration(300)}>
                  <FriendCard
                    name={req.requester?.name ?? 'Ẩn danh'}
                    avatarUrl={req.requester?.avatar_url}
                    role={req.requester?.role}
                    onPress={() => navigation.navigate('UserProfile', { userId: req.requester?.id })}
                    actionLabel="Chấp nhận"
                    actionIcon="checkmark"
                    onAction={() => handleAcceptRequest(req.id)}
                    secondaryAction={{ label: 'Từ chối', onPress: () => handleRejectRequest(req.id) }}
                  />
                </Animated.View>
              ))
            ) : (
              <View className="items-center py-12">
                <Ionicons name="mail-open-outline" size={40} color="#74777F" />
                <BodyText className="mt-3 text-on-surface-variant">Không có lời mời nào</BodyText>
              </View>
            )}
          </Animated.View>
        ) : null}

        {/* Friends Tab */}
        {activeTab === 'friends' ? (
          <Animated.View entering={FadeIn.duration(300)} className="px-5">
            {friendsLoading ? (
              <View className="items-center py-8">
                <ActivityIndicator size="small" color="#0056D2" />
              </View>
            ) : friends && friends.length > 0 ? (
              friends.map((f: any) => {
                const friend = f.requester_id === user?.id ? f.receiver : f.requester;
                return (
                  <Animated.View key={f.id} entering={FadeInDown.duration(300)}>
                    <FriendCard
                      name={friend?.name ?? 'Ẩn danh'}
                      avatarUrl={friend?.avatar_url}
                      role={friend?.role}
                      onPress={() => navigation.navigate('UserProfile', { userId: friend?.id })}
                      actionLabel="Huỷ"
                      actionIcon="close"
                      actionColor="#BA1A1A"
                      onAction={() => handleRemoveFriend(f.id, friend?.name ?? '')}
                    />
                  </Animated.View>
                );
              })
            ) : (
              <View className="items-center py-16">
                <View className="mb-4 h-20 w-20 items-center justify-center rounded-full bg-primary-container">
                  <Ionicons name="people" size={36} color="#0056D2" />
                </View>
                <TitleText className="text-center">Chưa có bạn bè</TitleText>
                <BodyText className="mt-2 text-center text-on-surface-variant">
                  Tìm kiếm và kết bạn với người khác
                </BodyText>
                <View className="mt-4">
                  <Button
                    title="Tìm bạn"
                    onPress={() => setActiveTab('search')}
                    icon={<Ionicons name="search" size={16} color="#FFFFFF" />}
                  />
                </View>
              </View>
            )}
          </Animated.View>
        ) : null}
      </ScrollView>
    </SafeScreen>
  );
}
