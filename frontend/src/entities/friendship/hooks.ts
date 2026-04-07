import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  searchUsers,
  sendFriendRequest,
  respondFriendRequest,
  removeFriend,
  getMyFriends,
  getPendingRequests,
} from '@/shared/lib/api';

export function useSearchUsers(query: string) {
  return useQuery({
    queryKey: ['search-users', query],
    queryFn: () => searchUsers(query),
    enabled: query.length >= 2,
  });
}

export function useMyFriends() {
  return useQuery({
    queryKey: ['my-friends'],
    queryFn: getMyFriends,
  });
}

export function usePendingRequests() {
  return useQuery({
    queryKey: ['pending-requests'],
    queryFn: getPendingRequests,
  });
}

export function useSendFriendRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (receiverId: string) => sendFriendRequest(receiverId),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['my-friends'] });
      queryClient.invalidateQueries({ queryKey: ['search-users'] });
    },
  });
}

export function useRespondFriendRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, accept }: { id: string; accept: boolean }) =>
      respondFriendRequest(id, accept),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['my-friends'] });
      queryClient.invalidateQueries({ queryKey: ['pending-requests'] });
    },
  });
}

export function useRemoveFriend() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (friendshipId: string) => removeFriend(friendshipId),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['my-friends'] });
    },
  });
}
