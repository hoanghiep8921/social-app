import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { AppStackParamList } from './types';
import { MainTabs } from './MainTabs';
import { QRPairingScreen } from '@/features/auth/screens/QRPairingScreen';
import { AlertDetailScreen } from '@/features/alerts/screens/AlertDetailScreen';
import { CreatePostScreen } from '@/features/community/screens/CreatePostScreen';
import { EditProfileScreen } from '@/features/auth/screens/EditProfileScreen';
import { GuardianDetailScreen } from '@/features/guardian/screens/GuardianDetailScreen';
import { PostAnalysisScreen } from '@/features/guardian/screens/PostAnalysisScreen';
import { FriendsScreen } from '@/features/friends/screens/FriendsScreen';
import { UserProfileScreen } from '@/features/friends/screens/UserProfileScreen';

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="QRPairing"
        component={QRPairingScreen}
        options={{
          headerShown: true,
          title: 'Kết nối người thân',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="AlertDetail"
        component={AlertDetailScreen}
        options={{
          headerShown: true,
          title: 'Chi tiết cảnh báo',
        }}
      />
      <Stack.Screen
        name="CreatePost"
        component={CreatePostScreen}
        options={{
          headerShown: true,
          title: 'Tạo bài viết',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{
          headerShown: true,
          title: 'Chỉnh sửa hồ sơ',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="GuardianDetail"
        component={GuardianDetailScreen}
        options={{
          headerShown: true,
          title: 'Chi tiết người giám hộ',
        }}
      />
      <Stack.Screen
        name="PostAnalysis"
        component={PostAnalysisScreen}
        options={{
          headerShown: true,
          title: 'Phân tích bài viết',
        }}
      />
      <Stack.Screen
        name="Friends"
        component={FriendsScreen}
        options={{
          headerShown: true,
          title: 'Bạn bè',
        }}
      />
      <Stack.Screen
        name="UserProfile"
        component={UserProfileScreen}
        options={{
          headerShown: true,
          title: 'Hồ sơ',
        }}
      />
    </Stack.Navigator>
  );
}
