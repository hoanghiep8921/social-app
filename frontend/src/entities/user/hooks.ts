import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/core/providers/AuthProvider';
import {
  updateProfile,
  getPairedProfiles,
  getMyPairs,
} from '@/shared/lib/api';

export function usePairedProfiles() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['paired-profiles', user?.id],
    queryFn: () => getPairedProfiles(user!.id),
    enabled: !!user,
  });
}

export function useMyPairs() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['my-pairs', user?.id],
    queryFn: () => getMyPairs(user!.id),
    enabled: !!user,
  });
}

export function useUpdateProfile() {
  const { user, setProfile } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: { name?: string; avatar_url?: string; role?: string }) =>
      updateProfile(user!.id, updates),
    onSuccess: (data) => {
      setProfile(data);
      queryClient.invalidateQueries({ queryKey: ['paired-profiles'] });
    },
  });
}
