import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, Pressable, TextInput, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSpring,
  withSequence,
  withRepeat,
  FadeIn,
  FadeInDown,
  FadeInUp,
  ZoomIn,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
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
  SkeletonList,
} from '@/shared/ui';
import type { AppStackParamList } from '@/core/navigation/types';
import { useAuth } from '@/core/providers/AuthProvider';
import { usePosts, useToggleLike, useMyLikes, useCreateComment, useComments } from '@/entities/post/hooks';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface PostAuthor {
  id: string;
  name: string;
  avatar_url: string | null;
  role: string;
}

interface PostWithAuthor {
  id: string;
  content: string;
  image_url: string | null;
  group_tag: string | null;
  risk_level: string | null;
  visibility: string;
  likes_count: number;
  comments_count: number;
  created_at: string;
  author: PostAuthor | null;
  post_likes?: { reaction: string }[];
}

interface CommentWithAuthor {
  id: string;
  content: string;
  created_at: string;
  author: PostAuthor | null;
}

// ---------------------------------------------------------------------------
// Reactions (Facebook-style)
// ---------------------------------------------------------------------------

const REACTIONS = [
  { key: 'like', emoji: '\u{1F44D}', label: 'Thich' },
  { key: 'love', emoji: '\u{2764}\u{FE0F}', label: 'Yeu thich' },
  { key: 'haha', emoji: '\u{1F606}', label: 'Haha' },
  { key: 'wow', emoji: '\u{1F62E}', label: 'Wow' },
  { key: 'sad', emoji: '\u{1F622}', label: 'Buon' },
  { key: 'angry', emoji: '\u{1F621}', label: 'Phan no' },
] as const;

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const GROUPS = [
  { id: 'chong-lua-dao', label: 'Chong lua dao' },
  { id: 'an-toan-mang', label: 'An toan mang' },
  { id: 'kinh-nghiem', label: 'Kinh nghiem' },
  { id: 'hoi-dap', label: 'Hoi dap' },
];

function formatTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Vua xong';
  if (minutes < 60) return `${minutes} phut truoc`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} gio truoc`;
  const days = Math.floor(hours / 24);
  return `${days} ngay truoc`;
}

// ---------------------------------------------------------------------------
// Reaction Picker (Spring bounce entrance)
// ---------------------------------------------------------------------------

function ReactionPicker({ visible, onSelect }: {
  visible: boolean;
  onSelect: (reaction: typeof REACTIONS[number]) => void;
}) {
  if (!visible) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(150)}
      className="absolute -top-16 left-0 z-50 flex-row items-center rounded-full bg-white px-2 py-1.5 shadow-lg"
      style={{ elevation: 8 }}
    >
      {REACTIONS.map((r, index) => (
        <Animated.View
          key={r.key}
          entering={ZoomIn.delay(index * 40).duration(250).springify().damping(10).stiffness(200)}
        >
          <AnimatedPressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onSelect(r);
            }}
            className="mx-0.5 h-10 w-10 items-center justify-center rounded-full"
          >
            <Text style={{ fontSize: 22, lineHeight: 26 }}>{r.emoji}</Text>
          </AnimatedPressable>
        </Animated.View>
      ))}
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
// Comment Item
// ---------------------------------------------------------------------------

const CommentItem = React.memo(function CommentItem({ comment }: { comment: CommentWithAuthor }) {
  const name = comment.author?.name ?? 'An danh';
  return (
    <Animated.View entering={FadeInDown.duration(250)} className="flex-row py-2.5">
      <Avatar name={name} size="sm" uri={comment.author?.avatar_url} />
      <View className="ml-3 flex-1">
        <View className="rounded-2xl bg-surface-container-low px-4 py-3">
          <Text className="font-lexend-semibold text-body-sm text-on-surface">{name}</Text>
          <BodyText className="mt-0.5">{comment.content}</BodyText>
        </View>
        <LabelText className="ml-4 mt-1 text-label-sm text-outline">
          {formatTimeAgo(comment.created_at)}
        </LabelText>
      </View>
    </Animated.View>
  );
});

// ---------------------------------------------------------------------------
// Comments Section
// ---------------------------------------------------------------------------

function CommentsSection({ postId }: { postId: string }) {
  const { data: comments, isLoading } = useComments(postId);
  const createComment = useCreateComment();
  const [text, setText] = useState('');

  const commentList = (comments ?? []) as CommentWithAuthor[];

  const handleSend = useCallback(async () => {
    if (!text.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await createComment.mutateAsync({ postId, content: text.trim() });
      setText('');
    } catch {
      Alert.alert('Loi', 'Khong the gui binh luan');
    }
  }, [text, postId, createComment]);

  return (
    <Animated.View entering={FadeInDown.duration(300).springify()} className="mb-4 rounded-2xl bg-surface-container-lowest px-4 pb-3 pt-1">
      {isLoading ? (
        <View className="py-6 items-center">
          <ActivityIndicator size="small" color="#0056D2" />
          <LabelText className="mt-2">Dang tai binh luan...</LabelText>
        </View>
      ) : commentList.length > 0 ? (
        commentList.map((c) => <CommentItem key={c.id} comment={c} />)
      ) : (
        <View className="py-4 items-center">
          <LabelText>Chua co binh luan. Hay la nguoi dau tien!</LabelText>
        </View>
      )}

      <KeyboardDoneBar nativeID={`comment-done-${postId}`} />
      <View className="flex-row items-center rounded-full bg-surface-container px-4 py-1 mt-2">
        <TextInput
          className="flex-1 font-lexend-regular text-body-md text-on-surface py-2.5"
          placeholder="Viet binh luan..."
          placeholderTextColor="#74777F"
          value={text}
          onChangeText={setText}
          multiline={false}
          returnKeyType="send"
          onSubmitEditing={handleSend}
          editable={!createComment.isPending}
          inputAccessoryViewID={`comment-done-${postId}`}
        />
        {createComment.isPending ? (
          <ActivityIndicator size="small" color="#0056D2" className="ml-2" />
        ) : (
          <Pressable
            onPress={handleSend}
            disabled={!text.trim()}
            className="ml-2 h-9 w-9 items-center justify-center rounded-full bg-primary"
            style={{ opacity: text.trim() ? 1 : 0.4 }}
          >
            <Ionicons name="arrow-up" size={18} color="#FFFFFF" />
          </Pressable>
        )}
      </View>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
// Post Card
// ---------------------------------------------------------------------------

interface PostCardProps {
  post: PostWithAuthor;
  myReaction: string | null;
  expanded: boolean;
  onLike: (postId: string, reaction: string) => void;
  onToggleComments: (postId: string) => void;
  onAuthorPress: (userId: string) => void;
  onAnalyze: (post: PostWithAuthor) => void;
}

const PostCard = React.memo(function PostCard({ post, myReaction, expanded, onLike, onToggleComments, onAuthorPress, onAnalyze }: PostCardProps) {
  const authorName = post.author?.name ?? 'An danh';
  const authorRole = (post.author?.role ?? 'elder') as 'elder' | 'caregiver';
  const [showReactions, setShowReactions] = useState(false);

  const activeReaction = myReaction
    ? REACTIONS.find((r) => r.key === myReaction) ?? REACTIONS[0]
    : null;

  const likeScale = useSharedValue(1);
  const likeAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: likeScale.get() }],
  }));

  const bounceAnimation = useCallback(() => {
    likeScale.set(
      withSequence(
        withSpring(1.15, { damping: 10, stiffness: 400 }),
        withSpring(1, { damping: 12, stiffness: 300 }),
      ),
    );
  }, [likeScale]);

  const handleLikePress = useCallback(() => {
    bounceAnimation();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onLike(post.id, myReaction ? myReaction : 'like');
  }, [post.id, onLike, myReaction, bounceAnimation]);

  const handleSelectReaction = useCallback((reaction: typeof REACTIONS[number]) => {
    bounceAnimation();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onLike(post.id, reaction.key);
    setShowReactions(false);
  }, [post.id, onLike, bounceAnimation]);

  return (
    <Card variant="elevated" className="mb-4">
      {/* Header */}
      <Pressable onPress={() => post.author?.id && onAuthorPress(post.author.id)} className="mb-3 flex-row items-center">
        <Avatar name={authorName} size="sm" uri={post.author?.avatar_url} />
        <View className="ml-3 flex-1">
          <View className="flex-row items-center flex-wrap">
            <Text className="font-lexend-semibold text-body-md text-on-surface">{authorName}</Text>
            <View className={`ml-2 rounded-full px-2 py-0.5 ${
              authorRole === 'caregiver' ? 'bg-primary-container' : 'bg-secondary-container'
            }`}>
              <Text className={`font-lexend-medium text-label-sm ${
                authorRole === 'caregiver' ? 'text-primary-on-container' : 'text-secondary-on-container'
              }`}>
                {authorRole === 'caregiver' ? 'Giam ho' : 'Cao tuoi'}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center">
            <Text className="font-lexend-regular text-label-sm text-outline">{formatTimeAgo(post.created_at)}</Text>
            <Text className="mx-1 text-outline">·</Text>
            <Ionicons
              name={post.visibility === 'public' ? 'globe-outline' : post.visibility === 'friends' ? 'people-outline' : 'lock-closed-outline'}
              size={12}
              color="#74777F"
            />
            <Text className="ml-1 font-lexend-regular text-label-sm text-outline">
              {post.visibility === 'public' ? 'Cong khai' : post.visibility === 'friends' ? 'Ban be' : 'Rieng tu'}
            </Text>
          </View>
        </View>
      </Pressable>

      {/* Risk badge */}
      {post.risk_level && post.risk_level !== 'safe' && post.risk_level !== 'low' ? (
        <Animated.View
          entering={FadeIn.duration(300)}
          className={`mb-2 flex-row items-center rounded-lg px-3 py-2 ${
            post.risk_level === 'critical' ? 'bg-error-container' :
            post.risk_level === 'high' ? 'bg-error-container' :
            'bg-tertiary-container'
          }`}
        >
          <Ionicons
            name="warning"
            size={16}
            color={post.risk_level === 'critical' || post.risk_level === 'high' ? '#BA1A1A' : '#845500'}
          />
          <Text className={`ml-2 font-lexend-medium text-label-sm ${
            post.risk_level === 'critical' || post.risk_level === 'high' ? 'text-error' : 'text-tertiary'
          }`}>
            {post.risk_level === 'critical' ? 'AI: Noi dung rat nguy hiem' :
             post.risk_level === 'high' ? 'AI: Noi dung nguy hiem' :
             'AI: Noi dung dang ngo'}
          </Text>
        </Animated.View>
      ) : post.risk_level === 'safe' || post.risk_level === 'low' ? (
        <View className="mb-2 flex-row items-center rounded-lg bg-secondary-container px-3 py-1.5">
          <Ionicons name="checkmark-circle" size={14} color="#1B6D24" />
          <Text className="ml-1.5 font-lexend-medium text-label-sm text-secondary">
            AI: An toan
          </Text>
        </View>
      ) : null}

      {/* Content */}
      <BodyText className="leading-6">{post.content}</BodyText>

      {/* Post image */}
      {post.image_url ? (
        <View className="mt-3 overflow-hidden rounded-2xl">
          <Image
            source={{ uri: post.image_url }}
            style={{ width: '100%', height: 220 }}
            contentFit="cover"
            transition={300}
            placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }}
          />
        </View>
      ) : null}

      {/* Reaction + Comment counts */}
      {(post.likes_count > 0 || post.comments_count > 0) ? (
        <View className="mt-3 flex-row items-center justify-between pb-1">
          {post.likes_count > 0 ? (
            <View className="flex-row flex-wrap items-center gap-1.5 flex-1">
              {(() => {
                const counts: Record<string, number> = {};
                for (const l of post.post_likes ?? []) {
                  counts[l.reaction] = (counts[l.reaction] ?? 0) + 1;
                }
                return Object.entries(counts).map(([key, count]) => {
                  const r = REACTIONS.find((r) => r.key === key);
                  return (
                    <View key={key} className="flex-row items-center rounded-full bg-surface-container px-2 py-0.5">
                      <Text style={{ fontSize: 12, lineHeight: 16 }}>{r?.emoji ?? '\u{1F44D}'}</Text>
                      <Text className="ml-1 font-lexend-medium text-label-sm text-on-surface-variant">{count}</Text>
                    </View>
                  );
                });
              })()}
            </View>
          ) : <View className="flex-1" />}

          {post.comments_count > 0 ? (
            <Pressable onPress={() => onToggleComments(post.id)} className="ml-2">
              <Text className="font-lexend-regular text-body-sm text-outline">
                {post.comments_count} binh luan
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {/* Action buttons */}
      <View className="relative mt-1 flex-row items-center border-t border-outline-variant pt-1">
        <ReactionPicker
          visible={showReactions}
          onSelect={handleSelectReaction}
        />

        {/* Like/React button */}
        <Pressable
          onPress={handleLikePress}
          onLongPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setShowReactions(true);
          }}
          delayLongPress={400}
          className="min-h-[44px] flex-1 flex-row items-center justify-center rounded-xl"
        >
          <Animated.View style={likeAnimStyle} className="flex-row items-center">
              {activeReaction ? (
                <>
                  <Text style={{ fontSize: 16, lineHeight: 20 }}>{activeReaction.emoji}</Text>
                  <Text className="ml-1.5 font-lexend-medium text-label-md text-primary">
                    {activeReaction.label}
                  </Text>
                </>
              ) : (
                <>
                  <Ionicons name="thumbs-up-outline" size={18} color="#44464F" />
                  <Text className="ml-1.5 font-lexend-medium text-label-md text-on-surface-variant">
                    Thich
                  </Text>
                </>
              )}
            </Animated.View>
        </Pressable>

        <View className="h-5 w-px bg-outline-variant" />

        {/* Comment button */}
        <Pressable
          onPress={() => onToggleComments(post.id)}
          className="min-h-[44px] flex-1 flex-row items-center justify-center rounded-xl"
        >
          <Ionicons
            name={expanded ? 'chatbubble' : 'chatbubble-outline'}
            size={20}
            color={expanded ? '#0056D2' : '#44464F'}
          />
          <Text className={`ml-1.5 font-lexend-medium text-label-md ${expanded ? 'text-primary' : 'text-on-surface-variant'}`}>
            Binh luan
          </Text>
        </Pressable>

        <View className="h-5 w-px bg-outline-variant" />

        {/* Analyze button */}
        <Pressable
          onPress={() => onAnalyze(post)}
          className="min-h-[44px] flex-1 flex-row items-center justify-center rounded-xl"
        >
          <Ionicons name="analytics-outline" size={20} color="#44464F" />
          <Text className="ml-1.5 font-lexend-medium text-label-md text-on-surface-variant">
            Kiem tra
          </Text>
        </Pressable>
      </View>
    </Card>
  );
});

// ---------------------------------------------------------------------------
// Floating Empty State
// ---------------------------------------------------------------------------

function FloatingEmptyIcon() {
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.set(
      withRepeat(
        withSequence(
          withTiming(-6, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      ),
    );
  }, [translateY]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.get() }],
  }));

  return (
    <Animated.View style={floatStyle} className="mb-4 h-20 w-20 items-center justify-center rounded-full bg-primary-container">
      <Ionicons name="chatbubbles-outline" size={36} color="#0056D2" />
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
// Community Screen
// ---------------------------------------------------------------------------

export function CommunityScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { profile } = useAuth();
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);

  const { data: posts, isLoading, refetch } = usePosts(activeGroup ?? undefined);
  const postList = (posts ?? []) as PostWithAuthor[];
  const postIds = useMemo(() => postList.map((p) => p.id), [postList]);
  const { data: myLikes } = useMyLikes(postIds);
  const myLikesMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const l of myLikes ?? []) {
      map.set(l.post_id, l.reaction);
    }
    return map;
  }, [myLikes]);
  const toggleLike = useToggleLike();

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleLike = useCallback((postId: string, reaction: string) => {
    toggleLike.mutate({ postId, reaction });
  }, [toggleLike]);

  const handleToggleComments = useCallback((postId: string) => {
    setExpandedPostId((prev) => (prev === postId ? null : postId));
  }, []);

  const handleAuthorPress = useCallback((userId: string) => {
    navigation.navigate('UserProfile', { userId });
  }, [navigation]);

  const handleAnalyzePost = useCallback((post: PostWithAuthor) => {
    navigation.navigate('PostAnalysis', {
      postId: post.id,
      content: post.content,
      imageUrl: post.image_url ?? undefined,
      authorName: post.author?.name ?? undefined,
    });
  }, [navigation]);

  return (
    <SafeScreen>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 50 : 0}
      >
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
        <Animated.View
          entering={FadeInDown.duration(350)}
          className="flex-row items-center justify-between px-5 pb-3 pt-4"
        >
          <HeadlineText>Cong dong</HeadlineText>
          <AnimatedPressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              navigation.navigate('CreatePost');
            }}
            className="h-12 w-12 items-center justify-center rounded-full bg-primary"
          >
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </AnimatedPressable>
        </Animated.View>

        {/* Group Tags */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16 }}
        >
          {GROUPS.map((group, index) => (
            <Animated.View key={group.id} entering={FadeInDown.delay(index * 60).duration(300)}>
              <Pressable
                onPress={() => {
                  Haptics.selectionAsync();
                  setActiveGroup((prev) => (prev === group.id ? null : group.id));
                }}
                className={`mr-2 min-h-[40px] items-center justify-center rounded-full px-4 ${
                  activeGroup === group.id ? 'bg-primary' : 'bg-surface-container'
                }`}
              >
                <Text className={`font-lexend-medium text-label-md ${
                  activeGroup === group.id ? 'text-white' : 'text-on-surface-variant'
                }`}>
                  {group.label}
                </Text>
              </Pressable>
            </Animated.View>
          ))}
        </ScrollView>

        {/* Create Post CTA */}
        <Animated.View entering={FadeInDown.delay(200).duration(350)}>
          <Pressable onPress={() => navigation.navigate('CreatePost')} className="px-5 mb-4">
            <Card variant="outlined" className="flex-row items-center">
              <Avatar name={profile?.name ?? ''} size="sm" uri={profile?.avatar_url} />
              <View className="ml-3 min-h-[44px] flex-1 justify-center rounded-full bg-surface-container px-4">
                <Text className="font-lexend-regular text-body-md text-on-surface-variant">
                  Ban dang nghi gi?
                </Text>
              </View>
              <Ionicons name="image-outline" size={22} color="#1B6D24" style={{ marginLeft: 12 }} />
            </Card>
          </Pressable>
        </Animated.View>

        {/* Loading skeleton */}
        {isLoading ? (
          <View className="px-5">
            <SkeletonList count={3} />
          </View>
        ) : null}

        {/* Posts */}
        {!isLoading ? (
          <View className="px-5">
            {postList.map((post, index) => (
              <Animated.View key={post.id} entering={FadeInUp.delay(index * 80).duration(400).springify()}>
                <PostCard
                  post={post}
                  myReaction={myLikesMap.get(post.id) ?? null}
                  expanded={expandedPostId === post.id}
                  onLike={handleLike}
                  onToggleComments={handleToggleComments}
                  onAuthorPress={handleAuthorPress}
                  onAnalyze={handleAnalyzePost}
                />
                {expandedPostId === post.id ? (
                  <CommentsSection postId={post.id} />
                ) : null}
              </Animated.View>
            ))}

            {postList.length === 0 ? (
              <View className="items-center py-16">
                <FloatingEmptyIcon />
                <TitleText className="text-center">Chua co bai viet nao</TitleText>
                <BodyText className="mt-2 text-center text-on-surface-variant">
                  Hay la nguoi dau tien chia se!
                </BodyText>
                <View className="mt-6">
                  <Button
                    title="Tao bai viet dau tien"
                    onPress={() => navigation.navigate('CreatePost')}
                    icon={<Ionicons name="add" size={18} color="#FFFFFF" />}
                  />
                </View>
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}
