import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Welcome: undefined;
  PhoneInput: undefined;
  OTPVerify: { email: string };
  ProfileSetup: undefined;
};

export type MainTabsParamList = {
  Home: undefined;
  Community: undefined;
  Check: undefined;
  Notifications: undefined;
  Settings: undefined;
};

export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabsParamList>;
  QRPairing: undefined;
  AlertDetail: { alertId: string };
  CreatePost: undefined;
  EditProfile: undefined;
  Friends: undefined;
  UserProfile: { userId: string };
  GuardianDetail: { personId: string; pairId: string };
  PostAnalysis: { postId: string; content: string; imageUrl?: string; authorName?: string };
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<AppStackParamList>;
};

// Module augmentation for useNavigation type safety
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
