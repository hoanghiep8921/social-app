import { useEffect, useRef, useState } from 'react';
import { Platform, Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { supabase } from '@/shared/lib/supabase';
import { useAuth } from '@/core/providers/AuthProvider';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function usePushNotifications() {
  const { user } = useAuth();
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const notificationListener = useRef<ReturnType<typeof Notifications.addNotificationReceivedListener> | null>(null);
  const responseListener = useRef<ReturnType<typeof Notifications.addNotificationResponseReceivedListener> | null>(null);

  useEffect(() => {
    if (!user) return;

    registerForPushNotifications().then((token) => {
      if (token) {
        setExpoPushToken(token);
        saveTokenToDatabase(user.id, token);
      }
    });

    notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
      console.log('Notification received:', notification.request.content);
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      console.log('Notification tapped:', response.notification.request.content.data);
    });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [user]);

  return { expoPushToken };
}

async function registerForPushNotifications(): Promise<string | null> {
  if (!Device.isDevice) {
    console.log('Push notifications require a physical device');
    return null;
  }

  // Expo Go SDK 53+ does not support remote push — need dev build
  const Constants = await import('expo-constants');
  if (Constants.default.appOwnership === 'expo') {
    console.log('Push notifications not supported in Expo Go (SDK 53+). Use dev build.');
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    Alert.alert(
      'Thông báo đẩy',
      'Vui lòng bật thông báo để nhận cảnh báo khi người thân gặp nguy hiểm.',
    );
    return null;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('guardian-alerts', {
      name: 'Cảnh báo Guardian',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#0056D2',
      sound: 'default',
    });
  }

  try {
    // projectId from app.json > expo > extra > eas > projectId
    // or from Constants.expoConfig
    const Constants = await import('expo-constants');
    const projectId = Constants.default.expoConfig?.extra?.eas?.projectId
      ?? Constants.default.easConfig?.projectId;

    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: projectId ?? undefined,
    });
    return tokenData.data;
  } catch (err) {
    // Push not supported in Expo Go SDK 53+ — silently skip
    console.log('Push token unavailable (Expo Go limitation):', (err as Error).message);
    return null;
  }
}

async function saveTokenToDatabase(userId: string, token: string) {
  try {
    const platform = Platform.OS as 'ios' | 'android';
    await supabase
      .from('devices')
      .upsert(
        { user_id: userId, fcm_token: token, platform },
        { onConflict: 'user_id,fcm_token' },
      );
    console.log('Push token saved:', token.substring(0, 30) + '...');
  } catch (err) {
    console.error('Error saving push token:', err);
  }
}
