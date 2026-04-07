import React, { useState, useCallback } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '@/core/providers/AuthProvider';
import { useBiometricAuth } from '@/shared/hooks/useBiometricAuth';
import { AuthStack } from './AuthStack';
import { AppStack } from './AppStack';
import { BiometricLockScreen } from '@/features/auth/screens/BiometricLockScreen';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { session, loading } = useAuth();
  const { isEnabled, biometricType, authenticate } = useBiometricAuth();
  const [unlocked, setUnlocked] = useState(false);

  const handleAuthenticate = useCallback(async () => {
    const success = await authenticate();
    if (success) setUnlocked(true);
    return success;
  }, [authenticate]);

  const handleSkip = useCallback(() => {
    setUnlocked(true);
  }, []);

  if (loading) {
    return null;
  }

  // Show biometric lock if logged in + biometric enabled + not yet unlocked
  if (session && isEnabled && !unlocked) {
    return (
      <BiometricLockScreen
        biometricType={biometricType}
        onAuthenticate={handleAuthenticate}
        onSkip={handleSkip}
      />
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {session ? (
        <Stack.Screen name="Main" component={AppStack} />
      ) : (
        <Stack.Screen
          name="Auth"
          component={AuthStack}
          options={{ animationTypeForReplace: 'pop' }}
        />
      )}
    </Stack.Navigator>
  );
}
