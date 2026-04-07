import React, { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import {
  SafeScreen,
  HeadlineText,
  TitleText,
  BodyText,
  LabelText,
  Card,
  Button,
  Avatar,
} from '@/shared/ui';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '@/core/providers/AuthProvider';
import { useBiometricAuth } from '@/shared/hooks/useBiometricAuth';
import { useTranslation } from 'react-i18next';
import { changeLanguage } from '@/shared/i18n';
import type { AppStackParamList } from '@/core/navigation/types';

// ---------- Types ----------

interface ToggleRowProps {
  label: string;
  value: boolean;
  onToggle: () => void;
}

interface SettingRowProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value?: string;
  onPress?: () => void;
}

// ---------- Toggle component ----------

function ToggleRow({ label, value, onToggle }: ToggleRowProps) {
  const translateX = useSharedValue(value ? 20 : 0);
  const bgOpacity = useSharedValue(value ? 1 : 0);

  const circleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.get() }],
  }));

  const trackActiveStyle = useAnimatedStyle(() => ({
    opacity: bgOpacity.get(),
  }));

  const handleToggle = () => {
    const next = !value;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    translateX.set(withSpring(next ? 20 : 0, { damping: 15, stiffness: 200 }));
    bgOpacity.set(withTiming(next ? 1 : 0, { duration: 200 }));
    onToggle();
  };

  return (
    <Pressable
      onPress={handleToggle}
      className="min-h-[48px] flex-row items-center justify-between py-3"
    >
      <BodyText className="flex-1 pr-4">{label}</BodyText>
      <View className="h-8 w-[52px] justify-center rounded-full bg-surface-container-high p-[2px]">
        <Animated.View
          style={trackActiveStyle}
          className="absolute bottom-0 left-0 right-0 top-0 rounded-full bg-primary"
        />
        <Animated.View
          style={circleStyle}
          className="h-7 w-7 rounded-full bg-white shadow-sm"
        />
      </View>
    </Pressable>
  );
}

// ---------- Setting row ----------

function SettingRow({ icon, label, value, onPress }: SettingRowProps) {
  return (
    <Pressable
      onPress={onPress}
      className="min-h-[48px] flex-row items-center justify-between py-3"
    >
      <View className="flex-row items-center flex-1">
        <Ionicons name={icon} size={20} color="#44464F" />
        <BodyText className="ml-3">{label}</BodyText>
      </View>
      {value ? (
        <LabelText className="mr-2">{value}</LabelText>
      ) : null}
      {onPress ? (
        <Ionicons name="chevron-forward" size={18} color="#74777F" />
      ) : null}
    </Pressable>
  );
}

// ---------- Divider ----------

function Divider() {
  return <View className="h-px bg-outline-variant" />;
}

// ---------- Section header ----------

function SectionHeader({ title, delay = 0 }: { title: string; delay?: number }) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(300)} className="mb-3 mt-6 px-5">
      <TitleText className="text-primary">{title}</TitleText>
    </Animated.View>
  );
}

// ---------- Font size controls ----------

function FontSizeControl() {
  const [fontSize, setFontSize] = useState(18);

  return (
    <View className="min-h-[48px] flex-row items-center justify-between py-3">
      <BodyText className="flex-1">Cỡ chữ</BodyText>
      <View className="flex-row items-center">
        <Pressable
          onPress={() => setFontSize((prev) => Math.max(14, prev - 2))}
          className="h-10 w-10 items-center justify-center rounded-full bg-surface-container"
        >
          <Ionicons name="remove" size={20} color="#1A1B21" />
        </Pressable>
        <LabelText className="mx-3 min-w-[32px] text-center">{fontSize}</LabelText>
        <Pressable
          onPress={() => setFontSize((prev) => Math.min(28, prev + 2))}
          className="h-10 w-10 items-center justify-center rounded-full bg-surface-container"
        >
          <Ionicons name="add" size={20} color="#1A1B21" />
        </Pressable>
      </View>
    </View>
  );
}

// ---------- Main screen ----------

export function SettingsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { t, i18n } = useTranslation();
  const { user, profile, signOut } = useAuth();
  const { isAvailable: biometricAvailable, isEnabled: biometricEnabled, biometricType, setEnabled: setBiometricEnabled } = useBiometricAuth();

  const [securityToggles, setSecurityToggles] = useState({
    pushNotifications: true,
    highContrast: false,
  });

  const [monitorToggles, setMonitorToggles] = useState({
    sms: true,
    url: true,
    suspiciousContent: true,
  });

  const [accessibilityToggles, setAccessibilityToggles] = useState({
    tts: false,
    vibration: true,
  });

  const handleSecurityToggle = useCallback((key: keyof typeof securityToggles) => {
    setSecurityToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleMonitorToggle = useCallback((key: keyof typeof monitorToggles) => {
    setMonitorToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleAccessibilityToggle = useCallback((key: keyof typeof accessibilityToggles) => {
    setAccessibilityToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleLogout = useCallback(() => {
    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất khỏi ứng dụng?',
      [
        { text: 'Huỷ', style: 'cancel' },
        { text: 'Đăng xuất', style: 'destructive', onPress: () => signOut() },
      ]
    );
  }, [signOut]);


  return (
    <SafeScreen>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeIn.duration(300)} className="px-5 pb-2 pt-4">
          <HeadlineText>{t('settings.title')}</HeadlineText>
        </Animated.View>

        {/* ---- Profile Section ---- */}
        <SectionHeader title="Hồ sơ" delay={50} />
        <Animated.View entering={FadeInDown.delay(100).duration(300)} className="px-5">
          <Card variant="elevated" className="flex-row items-center px-5 py-5">
            <Avatar name={profile?.name ?? ''} size="lg" uri={profile?.avatar_url} />
            <View className="ml-4 flex-1">
              <TitleText>{profile?.name ?? 'Chưa đặt tên'}</TitleText>
              <BodyText className="mt-0.5 text-on-surface-variant">
                {user?.email ?? profile?.phone ?? ''}
              </BodyText>
              <View className="mt-2 self-start rounded-full bg-primary-container px-3 py-1">
                <Text className="font-lexend-medium text-label-sm text-primary-on-container">
                  {profile?.role === 'elder' ? 'Người cao tuổi' : 'Người giám hộ'}
                </Text>
              </View>
            </View>
          </Card>
          <Button
            title="Chỉnh sửa hồ sơ"
            onPress={() => navigation.navigate('EditProfile')}
            variant="outline"
            className="mt-3"
            icon={<Ionicons name="create-outline" size={18} color="#0056D2" />}
          />
        </Animated.View>

        {/* ---- Bao mat Section ---- */}
        <SectionHeader title="Bảo mật" delay={150} />
        <Animated.View entering={FadeInDown.delay(300).duration(300)} className="px-5">
          <Card variant="outlined" className="px-5 py-2">
            {biometricAvailable ? (
              <>
                <ToggleRow
                  label={`Đăng nhập bằng ${biometricType}`}
                  value={biometricEnabled}
                  onToggle={() => setBiometricEnabled(!biometricEnabled)}
                />
                <Divider />
              </>
            ) : null}
            <ToggleRow
              label="Thông báo đẩy"
              value={securityToggles.pushNotifications}
              onToggle={() => handleSecurityToggle('pushNotifications')}
            />
            <Divider />
            <ToggleRow
              label="Chế độ tương phản cao"
              value={securityToggles.highContrast}
              onToggle={() => handleSecurityToggle('highContrast')}
            />
          </Card>
        </Animated.View>

        {/* ---- Giam sat Section ---- */}
        <SectionHeader title="Giám sát" delay={350} />
        <Animated.View entering={FadeInDown.delay(400).duration(300)} className="px-5">
          <Card variant="outlined" className="px-5 py-2">
            <ToggleRow
              label="Giám sát SMS"
              value={monitorToggles.sms}
              onToggle={() => handleMonitorToggle('sms')}
            />
            <Divider />
            <ToggleRow
              label="Kiểm tra liên kết"
              value={monitorToggles.url}
              onToggle={() => handleMonitorToggle('url')}
            />
            <Divider />
            <ToggleRow
              label="Phát hiện nội dung đáng ngờ"
              value={monitorToggles.suspiciousContent}
              onToggle={() => handleMonitorToggle('suspiciousContent')}
            />
          </Card>
        </Animated.View>

        {/* ---- Tro nang Section ---- */}
        <SectionHeader title="Trợ năng" delay={450} />
        <Animated.View entering={FadeInDown.delay(500).duration(300)} className="px-5">
          <Card variant="outlined" className="px-5 py-2">
            <FontSizeControl />
            <Divider />
            <ToggleRow
              label="Đọc cảnh báo bằng giọng nói"
              value={accessibilityToggles.tts}
              onToggle={() => handleAccessibilityToggle('tts')}
            />
            <Divider />
            <ToggleRow
              label="Rung khi cảnh báo"
              value={accessibilityToggles.vibration}
              onToggle={() => handleAccessibilityToggle('vibration')}
            />
          </Card>
        </Animated.View>

        {/* ---- Ngon ngu Section ---- */}
        <SectionHeader title={i18n.language === 'vi' ? 'Ngôn ngữ' : 'Language'} delay={500} />
        <Animated.View entering={FadeInDown.delay(550).duration(300)} className="px-5">
          <Card variant="outlined" className="flex-row p-1.5">
            <Pressable
              onPress={() => changeLanguage('vi')}
              className={`min-h-[44px] flex-1 flex-row items-center justify-center rounded-xl ${
                i18n.language === 'vi' ? 'bg-primary' : ''
              }`}
            >
              <Text className="text-[16px]">🇻🇳</Text>
              <Text className={`ml-2 font-lexend-medium text-label-lg ${
                i18n.language === 'vi' ? 'text-white' : 'text-on-surface-variant'
              }`}>
                Tiếng Việt
              </Text>
            </Pressable>
            <Pressable
              onPress={() => changeLanguage('en')}
              className={`min-h-[44px] flex-1 flex-row items-center justify-center rounded-xl ${
                i18n.language === 'en' ? 'bg-primary' : ''
              }`}
            >
              <Text className="text-[16px]">🇺🇸</Text>
              <Text className={`ml-2 font-lexend-medium text-label-lg ${
                i18n.language === 'en' ? 'text-white' : 'text-on-surface-variant'
              }`}>
                English
              </Text>
            </Pressable>
          </Card>
        </Animated.View>

        {/* ---- Ve ung dung Section ---- */}
        <SectionHeader title={t('settings.about')} delay={600} />
        <Animated.View entering={FadeInDown.delay(600).duration(300)} className="px-5">
          <Card variant="outlined" className="px-5 py-2">
            <SettingRow
              icon="information-circle-outline"
              label="Phiên bản"
              value="1.0.0"
            />
            <Divider />
            <SettingRow
              icon="shield-checkmark-outline"
              label="Chính sách bảo mật"
              onPress={() => {}}
            />
            <Divider />
            <SettingRow
              icon="document-text-outline"
              label="Điều khoản sử dụng"
              onPress={() => {}}
            />
          </Card>
        </Animated.View>

        {/* ---- Logout ---- */}
        <Animated.View entering={FadeInDown.delay(650).duration(300)} className="px-5 pb-12 pt-8">
          <Button
            title="Đăng xuất"
            onPress={handleLogout}
            variant="danger"
            icon={<Ionicons name="log-out-outline" size={20} color="#FFFFFF" />}
          />
        </Animated.View>
      </ScrollView>
    </SafeScreen>
  );
}
