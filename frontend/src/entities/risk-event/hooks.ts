import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuth } from '@/core/providers/AuthProvider';
import {
  getRiskEvents,
  getRiskEventsForElders,
  getRiskEventStats,
  analyzeRisk,
  getMyPairs,
} from '@/shared/lib/api';
import type { RiskLevel } from '@/shared/types';

export function useRiskEvents(options?: { riskLevel?: RiskLevel }) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['risk-events', user?.id, options?.riskLevel],
    queryFn: () => getRiskEvents(user!.id, { riskLevel: options?.riskLevel }),
    enabled: !!user,
  });
}

export function useElderRiskEvents() {
  const { user, profile } = useAuth();
  const role = (profile?.role ?? 'elder') as 'elder' | 'caregiver';

  return useQuery({
    queryKey: ['elder-risk-events', user?.id],
    queryFn: async () => {
      if (role === 'elder') {
        return getRiskEvents(user!.id);
      }
      // Caregiver: get risk events of all paired elders
      const pairs = await getMyPairs(user!.id);
      const elderIds = pairs
        .filter((p) => p.caregiver_id === user!.id)
        .map((p) => p.elder_id);
      if (!elderIds.length) return [];
      return getRiskEventsForElders(elderIds);
    },
    enabled: !!user && !!profile,
  });
}

export function useRiskEventStats(elderId?: string) {
  const { user } = useAuth();
  const targetId = elderId ?? user?.id;

  return useQuery({
    queryKey: ['risk-event-stats', targetId],
    queryFn: () => getRiskEventStats(targetId!),
    enabled: !!targetId,
  });
}

export function useAnalyzeRisk() {
  return useMutation({
    mutationFn: (params: {
      type: 'sms_scam' | 'phishing_url' | 'suspicious_content';
      content: string;
      deviceId?: string;
    }) => analyzeRisk(params),
  });
}
