import React from 'react';
import { Platform } from 'react-native';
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

const modalOptions = {
  presentation: 'formSheet' as const,
  gestureEnabled: true,
  animation: 'slide_from_bottom' as const,
  headerShown: true,
  headerShadowVisible: false,
  headerStyle: { backgroundColor: '#FAF8FF' },
  headerTitleStyle: { fontFamily: 'Lexend_600SemiBold', fontSize: 17 },
  headerTintColor: '#0056D2',
  ...(Platform.OS === 'ios' ? { sheetCornerRadius: 24 } : {}),
};

const pushOptions = {
  headerShown: true,
  animation: 'slide_from_right' as const,
  headerShadowVisible: false,
  headerStyle: { backgroundColor: '#FAF8FF' },
  headerTitleStyle: { fontFamily: 'Lexend_600SemiBold', fontSize: 17 },
  headerTintColor: '#0056D2',
  headerBackTitleVisible: false,
};

export function AppStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        contentStyle: { backgroundColor: '#FAF8FF' },
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="QRPairing"
        component={QRPairingScreen}
        options={{
          ...modalOptions,
          title: 'Ket noi nguoi than',
        }}
      />
      <Stack.Screen
        name="AlertDetail"
        component={AlertDetailScreen}
        options={{
          ...pushOptions,
          title: 'Chi tiet canh bao',
        }}
      />
      <Stack.Screen
        name="CreatePost"
        component={CreatePostScreen}
        options={{
          ...modalOptions,
          title: 'Tao bai viet',
        }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{
          ...modalOptions,
          title: 'Chinh sua ho so',
        }}
      />
      <Stack.Screen
        name="GuardianDetail"
        component={GuardianDetailScreen}
        options={{
          ...pushOptions,
          title: 'Chi tiet nguoi giam ho',
        }}
      />
      <Stack.Screen
        name="PostAnalysis"
        component={PostAnalysisScreen}
        options={{
          ...pushOptions,
          title: 'Phan tich bai viet',
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen
        name="Friends"
        component={FriendsScreen}
        options={{
          ...pushOptions,
          title: 'Ban be',
        }}
      />
      <Stack.Screen
        name="UserProfile"
        component={UserProfileScreen}
        options={{
          ...pushOptions,
          title: 'Ho so',
        }}
      />
    </Stack.Navigator>
  );
}
