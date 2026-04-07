import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getPosts,
  createPost,
  deletePost,
  getComments,
  createComment,
  toggleLike,
  getMyLikes,
} from '@/shared/lib/api';

export function usePosts(groupTag?: string) {
  return useQuery({
    queryKey: ['posts', groupTag],
    queryFn: () => getPosts({ groupTag: groupTag ?? undefined }),
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: { content: string; imageUrl?: string; groupTag?: string; visibility?: 'public' | 'friends' | 'private' }) =>
      createPost(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) => deletePost(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useComments(postId: string) {
  return useQuery({
    queryKey: ['comments', postId],
    queryFn: () => getComments(postId),
    enabled: !!postId,
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, content }: { postId: string; content: string }) =>
      createComment(postId, content),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['comments', variables.postId] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function useToggleLike() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, reaction }: { postId: string; reaction: string }) =>
      toggleLike(postId, reaction),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['my-likes'] });
    },
  });
}

export function useMyLikes(postIds: string[]) {
  return useQuery({
    queryKey: ['my-likes', postIds],
    queryFn: () => getMyLikes(postIds),
    enabled: postIds.length > 0,
  });
}
