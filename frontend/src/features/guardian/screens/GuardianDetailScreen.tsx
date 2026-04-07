import React, { useCallback } from 'react';
import { View, Text, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  SafeScreen,
  HeadlineText,
  TitleText,
  BodyText,
  LabelText,
  Card,
  Avatar,
  Button,
} from '@/shared/ui';
import { getProfile, unpair } from '@/shared/lib/api';
import { useRiskEventStats } from '@/entities/risk-event/hooks';
import type { AppStackParamList } from '@/core/navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'GuardianDetail'>;

export function GuardianDetailScreen({ route }: Props) {
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { personId, pairId } = route.params;

  const { data: person, isLoading } = useQuery({
    queryKey: ['guardian-profile', personId],
    queryFn: () => getProfile(personId),
  });

  const { data: stats } = useRiskEventStats(personId);

  const handleRemoveGuardian = useCallback(() => {
    Alert.alert(
      'Xoá người giám hộ',
      `Bạn có chắc muốn xoá kết nối với ${person?.name ?? 'người này'}?\n\nSau khi xoá, bạn sẽ không nhận được cảnh báo bảo vệ từ người này nữa.`,
      [
        { text: 'Huỷ', style: 'cancel' },
        {
          text: 'Xoá kết nối',
          style: 'destructive',
          onPress: async () => {
            try {
              await unpair(pairId);
              queryClient.invalidateQueries({ queryKey: ['my-pairs'] });
              queryClient.invalidateQueries({ queryKey: ['paired-profiles'] });
              Alert.alert('Đã xoá', 'Đã xoá kết nối người giám hộ', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (err) {
              Alert.alert('Lỗi', 'Không thể xoá kết nối. Vui lòng thử lại.');
            }
          },
        },
      ],
    );
  }, [pairId, person, queryClient, navigation]);

  if (isLoading) {
    return (
      <SafeScreen edges={['bottom']}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#0056D2" />
        </View>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen edges={['bottom']}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <Animated.View entering={FadeInDown.duration(500)} className="items-center px-5 pt-8 pb-6">
          <Avatar name={person?.name ?? ''} size="lg" uri={person?.avatar_url} />
          <HeadlineText className="mt-4">{person?.name ?? ''}</HeadlineText>
          <View className="mt-2 flex-row items-center rounded-full bg-secondary-container px-4 py-1.5">
            <Ionicons name="shield-checkmark" size={16} color="#1B6D24" />
            <Text className="ml-1.5 font-lexend-medium text-label-md text-secondary">
              {person?.role === 'elder' ? 'Người được bảo vệ' : 'Người giám hộ'}
            </Text>
          </View>
          <View className="mt-2 flex-row items-center">
            <View className="mr-2 h-2.5 w-2.5 rounded-full bg-secondary" />
            <LabelText className="text-label-sm text-secondary">Đang kết nối</LabelText>
          </View>
        </Animated.View>

        {/* Stats */}
        {stats ? (
          <Animated.View entering={FadeInDown.delay(100).duration(500)} className="px-5 mb-6">
            <TitleText className="mb-3">Thống kê bảo vệ (7 ngày)</TitleText>
            <View className="flex-row gap-3">
              <Card variant="filled" className="flex-1 items-center py-4">
                <Text className="font-lexend-bold text-title-lg text-on-surface">{stats.total}</Text>
                <LabelText className="mt-1 text-center text-label-sm">Sự kiện</LabelText>
              </Card>
              <Card variant="filled" className="flex-1 items-center py-4">
                <Text className="font-lexend-bold text-title-lg text-error">
                  {(stats.byLevel.high ?? 0) + (stats.byLevel.critical ?? 0)}
                </Text>
                <LabelText className="mt-1 text-center text-label-sm">Nguy hiểm</LabelText>
              </Card>
              <Card variant="filled" className="flex-1 items-center py-4">
                <Text className="font-lexend-bold text-title-lg text-secondary">
                  {(stats.byLevel.safe ?? 0) + (stats.byLevel.low ?? 0)}
                </Text>
                <LabelText className="mt-1 text-center text-label-sm">An toàn</LabelText>
              </Card>
            </View>
          </Animated.View>
        ) : null}

        {/* Info */}
        <Animated.View entering={FadeInDown.delay(200).duration(500)} className="px-5 mb-6">
          <TitleText className="mb-3">Thông tin</TitleText>
          <Card variant="outlined">
            <View className="flex-row items-center py-3 border-b border-outline-variant">
              <Ionicons name="mail-outline" size={20} color="#44464F" />
              <BodyText className="ml-3">{person?.phone ?? 'Chưa có email'}</BodyText>
            </View>
            <View className="flex-row items-center py-3 border-b border-outline-variant">
              <Ionicons name="shield-outline" size={20} color="#44464F" />
              <BodyText className="ml-3">
                {person?.role === 'elder' ? 'Người cao tuổi' : 'Người giám hộ'}
              </BodyText>
            </View>
            <View className="flex-row items-center py-3">
              <Ionicons name="calendar-outline" size={20} color="#44464F" />
              <BodyText className="ml-3">
                Tham gia: {person?.created_at ? new Date(person.created_at).toLocaleDateString('vi-VN') : ''}
              </BodyText>
            </View>
          </Card>
        </Animated.View>

        {/* Remove button */}
        <Animated.View entering={FadeInDown.delay(300).duration(500)} className="px-5 pb-8">
          <Button
            title="Xoá người giám hộ"
            onPress={handleRemoveGuardian}
            variant="danger"
            icon={<Ionicons name="trash-outline" size={18} color="#FFFFFF" />}
          />
        </Animated.View>
      </ScrollView>
    </SafeScreen>
  );
}
