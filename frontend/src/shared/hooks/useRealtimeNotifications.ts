import { useEffect, useRef } from 'react';
import { Alert } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/shared/lib/supabase';
import { useAuth } from '@/core/providers/AuthProvider';

export function useRealtimeNotifications() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('app-notifications')
      // Friend requests
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'friendships',
          filter: `receiver_id=eq.${user.id}`,
        },
        async (payload) => {
          // Fetch requester name
          const { data: requester } = await supabase
            .from('profiles')
            .select('name')
            .eq('id', payload.new.requester_id)
            .single();

          const name = requester?.name ?? 'Ai đó';
          Alert.alert(
            '👋 Lời mời kết bạn',
            `${name} muốn kết bạn với bạn`,
            [
              { text: 'Để sau' },
              {
                text: 'Xem',
                onPress: () => {
                  queryClient.invalidateQueries({ queryKey: ['pending-requests'] });
                },
              },
            ],
          );
          queryClient.invalidateQueries({ queryKey: ['pending-requests'] });
          queryClient.invalidateQueries({ queryKey: ['my-friends'] });
        },
      )
      // Friend accepted
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'friendships',
          filter: `requester_id=eq.${user.id}`,
        },
        async (payload) => {
          if (payload.new.status === 'accepted') {
            const { data: receiver } = await supabase
              .from('profiles')
              .select('name')
              .eq('id', payload.new.receiver_id)
              .single();

            const name = receiver?.name ?? 'Ai đó';
            Alert.alert('🎉 Kết bạn thành công', `${name} đã chấp nhận lời mời kết bạn`);
            queryClient.invalidateQueries({ queryKey: ['my-friends'] });
            queryClient.invalidateQueries({ queryKey: ['pending-requests'] });
          }
        },
      )
      // New alerts (risk events)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'alerts',
          filter: `caregiver_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['alerts'] });
        },
      )
      // Guardian pair changes
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'guardian_pairs',
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['my-pairs'] });
          queryClient.invalidateQueries({ queryKey: ['paired-profiles'] });
        },
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      channel.unsubscribe();
    };
  }, [user, queryClient]);
}
