import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/core/providers/AuthProvider';
import { getAlerts, acknowledgeAlert } from '@/shared/lib/api';

export function useAlerts(options?: { status?: string }) {
  const { user, profile } = useAuth();
  const role = (profile?.role ?? 'elder') as 'elder' | 'caregiver';

  return useQuery({
    queryKey: ['alerts', user?.id, role, options?.status],
    queryFn: () => getAlerts(user!.id, role, { status: options?.status }),
    enabled: !!user,
  });
}

export function useAcknowledgeAlert() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (alertId: string) => acknowledgeAlert(alertId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
    },
  });
}
