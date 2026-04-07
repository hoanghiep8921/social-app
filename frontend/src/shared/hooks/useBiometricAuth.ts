import { useCallback, useEffect, useState } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BIOMETRIC_ENABLED_KEY = '@guardian_biometric_enabled';

export function useBiometricAuth() {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const [biometricType, setBiometricType] = useState<string>('Sinh trắc học');

  useEffect(() => {
    checkAvailability();
    loadEnabled();
  }, []);

  const checkAvailability = async () => {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    setIsAvailable(compatible && enrolled);

    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
    if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      setBiometricType('Face ID');
    } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      setBiometricType('Vân tay');
    }
  };

  const loadEnabled = async () => {
    const val = await AsyncStorage.getItem(BIOMETRIC_ENABLED_KEY);
    setIsEnabled(val === 'true');
  };

  const setEnabled = useCallback(async (enabled: boolean) => {
    if (enabled) {
      // Verify biometric before enabling
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Xác nhận để bật đăng nhập sinh trắc học',
        cancelLabel: 'Huỷ',
        disableDeviceFallback: false,
      });
      if (!result.success) return false;
    }
    await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, enabled ? 'true' : 'false');
    setIsEnabled(enabled);
    return true;
  }, []);

  const authenticate = useCallback(async (): Promise<boolean> => {
    if (!isAvailable || !isEnabled) return false;

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: `Đăng nhập bằng ${biometricType}`,
      cancelLabel: 'Dùng mật khẩu',
      disableDeviceFallback: false,
    });

    return result.success;
  }, [isAvailable, isEnabled, biometricType]);

  return {
    isAvailable,
    isEnabled,
    biometricType,
    setEnabled,
    authenticate,
  };
}
