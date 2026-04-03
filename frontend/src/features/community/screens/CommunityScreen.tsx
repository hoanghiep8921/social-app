import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  FadeIn,
} from 'react-native-reanimated';
import {
  SafeScreen,
  HeadlineText,
  TitleText,
  BodyText,
  LabelText,
  Card,
  Avatar,
  LoadingSkeleton,
} from '@/shared/ui';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface GroupTag {
  id: string;
  label: string;
}

interface PostAuthor {
  name: string;
  avatarUrl: string | null;
  role: 'elder' | 'caregiver';
}

interface Post {
  id: string;
  author: PostAuthor;
  content: string;
  time: string;
  likes: number;
  comments: number;
  isTip: boolean;
}

// ---------------------------------------------------------------------------
// Mock data
// ---------------------------------------------------------------------------

const GROUPS: GroupTag[] = [
  { id: '1', label: 'Chống lừa đảo' },
  { id: '2', label: 'An toàn mạng' },
  { id: '3', label: 'Kinh nghiệm' },
  { id: '4', label: 'Hỏi đáp' },
];

const MOCK_POSTS: Post[] = [
  {
    id: 'p1',
    author: { name: 'Trần Văn Bình', avatarUrl: null, role: 'caregiver' },
    content:
      'Cảnh báo: Có cuộc gọi giả danh ngân hàng Vietcombank yêu cầu cung cấp mã OTP. Tuyệt đối không cung cấp mã OTP cho bất kỳ ai!',
    time: '2 giờ trước',
    likes: 12,
    comments: 3,
    isTip: false,
  },
  {
    id: 'p2',
    author: { name: 'Nguyễn Thị Mai', avatarUrl: null, role: 'caregiver' },
    content:
      'Mẹ tôi vừa nhận tin nhắn trúng thưởng 500 triệu. May mà Guardian đã cảnh báo kịp thời. Cảm ơn ứng dụng!',
    time: '4 giờ trước',
    likes: 24,
    comments: 7,
    isTip: false,
  },
  {
    id: 'p3',
    author: { name: 'Lê Hoàng Nam', avatarUrl: null, role: 'caregiver' },
    content:
      'Mẹo: Nên cài đặt Guardian cho tất cả người thân lớn tuổi. Ứng dụng rất dễ sử dụng và hoàn toàn miễn phí.',
    time: '6 giờ trước',
    likes: 45,
    comments: 11,
    isTip: true,
  },
  {
    id: 'p4',
    author: { name: 'Phạm Thị Hoa', avatarUrl: null, role: 'elder' },
    content:
      'Hỏi: Có ai biết cách chặn cuộc gọi spam trên điện thoại Samsung không ạ?',
    time: '8 giờ trước',
    likes: 8,
    comments: 15,
    isTip: false,
  },
  {
    id: 'p5',
    author: { name: 'Đỗ Minh Tuấn', avatarUrl: null, role: 'caregiver' },
    content:
      'Bố tôi suýt chuyển tiền cho kẻ lừa đảo giả danh công an. Nhờ ứng dụng phát hiện kịp thời. Mọi người cảnh giác nhé!',
    time: '10 giờ trước',
    likes: 31,
    comments: 9,
    isTip: false,
  },
];

// ---------------------------------------------------------------------------
// Role Badge (community-specific, not the risk Badge)
// ---------------------------------------------------------------------------

interface RoleBadgeProps {
  role: 'elder' | 'caregiver';
}

const RoleBadge = React.memo(function RoleBadge({ role }: RoleBadgeProps) {
  const isCaregiver = role === 'caregiver';
  return (
    <View
      className={`rounded-full px-2.5 py-0.5 ${
        isCaregiver ? 'bg-primary-container' : 'bg-secondary-container'
      }`}
    >
      <Text
        className={`font-lexend-medium text-label-sm ${
          isCaregiver ? 'text-primary-on-container' : 'text-secondary-on-container'
        }`}
      >
        {isCaregiver ? 'Người giám hộ' : 'Người cao tuổi'}
      </Text>
    </View>
  );
});

// ---------------------------------------------------------------------------
// Group Pill
// ---------------------------------------------------------------------------

interface GroupPillProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

const GroupPill = React.memo(function GroupPill({
  label,
  active,
  onPress,
}: GroupPillProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`mr-2 min-h-[44px] items-center justify-center rounded-full px-5 ${
        active ? 'bg-primary' : 'bg-surface-container'
      }`}
    >
      <Text
        className={`font-lexend-medium text-label-lg ${
          active ? 'text-white' : 'text-on-surface-variant'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
});

// ---------------------------------------------------------------------------
// Post Action Button
// ---------------------------------------------------------------------------

interface PostActionProps {
  icon: keyof typeof Ionicons.glyphMap;
  count: number;
  onPress: () => void;
}

const PostAction = React.memo(function PostAction({
  icon,
  count,
  onPress,
}: PostActionProps) {
  return (
    <Pressable
      onPress={onPress}
      className="min-h-[48px] min-w-[48px] flex-row items-center justify-center rounded-xl px-2"
    >
      <Ionicons name={icon} size={22} color="#44464F" />
      {count > 0 ? (
        <LabelText className="ml-1.5 text-label-md">{String(count)}</LabelText>
      ) : null}
    </Pressable>
  );
});

// ---------------------------------------------------------------------------
// Post Card
// ---------------------------------------------------------------------------

interface PostCardProps {
  authorName: string;
  authorAvatarUrl: string | null;
  authorRole: 'elder' | 'caregiver';
  content: string;
  time: string;
  likes: number;
  comments: number;
  isTip: boolean;
}

const PostCard = React.memo(function PostCard({
  authorName,
  authorAvatarUrl,
  authorRole,
  content,
  time,
  likes,
  comments,
  isTip,
}: PostCardProps) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const handlePressIn = useCallback(() => {
    scale.set(withTiming(0.98, { duration: 100 }));
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.set(withTiming(1, { duration: 150 }));
  }, [scale]);

  const handleLike = useCallback(() => {}, []);
  const handleComment = useCallback(() => {}, []);
  const handleShare = useCallback(() => {}, []);

  return (
    <Animated.View style={animStyle}>
      <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut}>
        <Card
          variant={isTip ? 'filled' : 'elevated'}
          className={`mb-4 ${isTip ? 'border border-secondary-container' : ''}`}
        >
          {/* Header */}
          <View className="mb-3 flex-row items-center">
            <Avatar name={authorName} uri={authorAvatarUrl} size="sm" />
            <View className="ml-3 flex-1">
              <View className="flex-row items-center">
                <BodyText className="font-lexend-semibold">{authorName}</BodyText>
                <View className="ml-2">
                  <RoleBadge role={authorRole} />
                </View>
              </View>
              <LabelText className="text-body-sm">{time}</LabelText>
            </View>
          </View>

          {/* Tip indicator */}
          {isTip ? (
            <View className="mb-2 flex-row items-center">
              <Ionicons name="bulb" size={18} color="#1B6D24" />
              <Text className="ml-1.5 font-lexend-semibold text-label-md text-secondary">
                {'Mẹo hữu ích'}
              </Text>
            </View>
          ) : null}

          {/* Content */}
          <BodyText className="mb-4 leading-6">{content}</BodyText>

          {/* Actions */}
          <View className="flex-row items-center border-t border-outline-variant pt-2">
            <PostAction icon="heart-outline" count={likes} onPress={handleLike} />
            <PostAction
              icon="chatbubble-outline"
              count={comments}
              onPress={handleComment}
            />
            <PostAction icon="share-outline" count={0} onPress={handleShare} />
          </View>
        </Card>
      </Pressable>
    </Animated.View>
  );
});

// ---------------------------------------------------------------------------
// Bottom Loading Skeleton
// ---------------------------------------------------------------------------

function FeedLoadingSkeleton() {
  return (
    <View className="mb-6 rounded-lg bg-surface-container-lowest p-6">
      <View className="mb-4 flex-row items-center">
        <LoadingSkeleton width={40} height={40} borderRadius={9999} />
        <View className="ml-3 flex-1">
          <LoadingSkeleton height={16} className="mb-2" />
          <LoadingSkeleton width={100} height={12} />
        </View>
      </View>
      <LoadingSkeleton height={14} className="mb-2" />
      <LoadingSkeleton height={14} className="mb-2" />
      <LoadingSkeleton width={180} height={14} />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Community Screen
// ---------------------------------------------------------------------------

export function CommunityScreen() {
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const handleGroupPress = useCallback((id: string) => {
    setActiveGroup((prev) => (prev === id ? null : id));
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  }, []);

  const handleCreatePost = useCallback(() => {}, []);

  const renderPost = useCallback((post: Post) => {
    return (
      <PostCard
        key={post.id}
        authorName={post.author.name}
        authorAvatarUrl={post.author.avatarUrl}
        authorRole={post.author.role}
        content={post.content}
        time={post.time}
        likes={post.likes}
        comments={post.comments}
        isTip={post.isTip}
      />
    );
  }, []);

  return (
    <SafeScreen>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1"
        contentContainerClassName="pb-8"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View className="flex-row items-center justify-between px-5 pb-3 pt-4">
          <HeadlineText>{'Cộng đồng'}</HeadlineText>
          <Pressable
            onPress={handleCreatePost}
            className="min-h-[48px] min-w-[48px] items-center justify-center"
          >
            <Ionicons name="add-circle-outline" size={28} color="#0056D2" />
          </Pressable>
        </View>

        {/* Group Tags Horizontal Scroll */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-5 pb-4"
        >
          {GROUPS.map((group) => (
            <GroupPill
              key={group.id}
              label={group.label}
              active={activeGroup === group.id}
              onPress={() => handleGroupPress(group.id)}
            />
          ))}
        </ScrollView>

        {/* Create Post Card */}
        <View className="px-5">
          <Card variant="elevated" className="mb-5">
            <View className="flex-row items-center">
              <Avatar name="B" size="sm" />
              <Pressable
                onPress={handleCreatePost}
                className="ml-3 min-h-[48px] flex-1 justify-center rounded-xl bg-surface-container px-4"
              >
                <Text className="font-lexend-regular text-body-md text-on-surface-variant">
                  {'Chia sẻ kinh nghiệm bảo vệ người thân...'}
                </Text>
              </Pressable>
            </View>
            <View className="mt-3 flex-row items-center border-t border-outline-variant pt-3">
              <Pressable
                onPress={handleCreatePost}
                className="min-h-[48px] min-w-[48px] flex-row items-center justify-center rounded-xl px-3"
              >
                <Ionicons name="camera-outline" size={22} color="#0056D2" />
              </Pressable>
              <Pressable
                onPress={handleCreatePost}
                className="min-h-[48px] min-w-[48px] flex-row items-center justify-center rounded-xl px-3"
              >
                <Ionicons name="image-outline" size={22} color="#1B6D24" />
              </Pressable>
              <Pressable
                onPress={handleCreatePost}
                className="min-h-[48px] min-w-[48px] flex-row items-center justify-center rounded-xl px-3"
              >
                <Ionicons name="link-outline" size={22} color="#44464F" />
              </Pressable>
            </View>
          </Card>
        </View>

        {/* Feed Posts */}
        <Animated.View entering={FadeIn.duration(400)} className="px-5">
          {MOCK_POSTS.map(renderPost)}
        </Animated.View>

        {/* Bottom loading skeleton for infinite scroll feel */}
        <View className="px-5">
          <FeedLoadingSkeleton />
        </View>
      </ScrollView>
    </SafeScreen>
  );
}
