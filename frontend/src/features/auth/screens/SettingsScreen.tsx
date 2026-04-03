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

// ---------- Toggle component (same pattern as NotificationsScreen) ----------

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
      <BodyText className="flex-1">Co chu</BodyText>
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

// ---------- Mock data ----------

const MOCK_PROFILE = {
  name: 'Nguyen Thi Lan',
  phone: '0912 345 678',
  role: 'elder' as const,
  avatarUri: undefined as string | undefined,
};

const MOCK_PAIRED = {
  name: 'Nguyen Van An',
  phone: '0987 654 321',
  role: 'caregiver' as const,
  avatarUri: undefined as string | undefined,
};

// ---------- Main screen ----------

export function SettingsScreen() {
  const [securityToggles, setSecurityToggles] = useState({
    biometric: false,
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
      'Dang xuat',
      'Ban co chac chan muon dang xuat khoi ung dung?',
      [
        { text: 'Huy', style: 'cancel' },
        { text: 'Dang xuat', style: 'destructive', onPress: () => {} },
      ]
    );
  }, []);

  const handleDisconnect = useCallback(() => {
    Alert.alert(
      'Huy ket noi',
      'Ban co chac chan muon huy ket noi voi nguoi than?',
      [
        { text: 'Huy', style: 'cancel' },
        { text: 'Xac nhan', style: 'destructive', onPress: () => {} },
      ]
    );
  }, []);

  return (
    <SafeScreen>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeIn.duration(300)} className="px-5 pb-2 pt-4">
          <HeadlineText>Cai dat</HeadlineText>
        </Animated.View>

        {/* ---- Profile Section ---- */}
        <SectionHeader title="Ho so" delay={50} />
        <Animated.View entering={FadeInDown.delay(100).duration(300)} className="px-5">
          <Card variant="elevated" className="flex-row items-center px-5 py-5">
            <Avatar name={MOCK_PROFILE.name} size="lg" />
            <View className="ml-4 flex-1">
              <TitleText>{MOCK_PROFILE.name}</TitleText>
              <BodyText className="mt-0.5 text-on-surface-variant">
                {MOCK_PROFILE.phone}
              </BodyText>
              <View className="mt-2 self-start rounded-full bg-primary-container px-3 py-1">
                <Text className="font-lexend-medium text-label-sm text-primary-on-container">
                  {MOCK_PROFILE.role === 'elder' ? 'Nguoi cao tuoi' : 'Nguoi giam ho'}
                </Text>
              </View>
            </View>
          </Card>
          <Button
            title="Chinh sua ho so"
            onPress={() => {}}
            variant="outline"
            className="mt-3"
            icon={<Ionicons name="create-outline" size={18} color="#0056D2" />}
          />
        </Animated.View>

        {/* ---- Ket noi Section ---- */}
        <SectionHeader title="Ket noi" delay={150} />
        <Animated.View entering={FadeInDown.delay(200).duration(300)} className="px-5">
          <Card variant="outlined" className="px-5 py-4">
            <LabelText className="mb-3">
              {MOCK_PROFILE.role === 'elder'
                ? 'Nguoi giam ho'
                : 'Nguoi than duoc bao ve'}
            </LabelText>

            {MOCK_PAIRED ? (
              <View className="flex-row items-center">
                <Avatar name={MOCK_PAIRED.name} size="md" />
                <View className="ml-3 flex-1">
                  <BodyText className="font-lexend-semibold">{MOCK_PAIRED.name}</BodyText>
                  <LabelText className="mt-0.5">{MOCK_PAIRED.phone}</LabelText>
                </View>
                <View className="rounded-full bg-secondary-container px-2.5 py-1">
                  <Text className="font-lexend-medium text-label-sm text-secondary-on-container">
                    Da ket noi
                  </Text>
                </View>
              </View>
            ) : (
              <View className="items-center py-4">
                <Ionicons name="people-outline" size={32} color="#74777F" />
                <BodyText className="mt-2 text-on-surface-variant">Chua ket noi</BodyText>
              </View>
            )}
          </Card>
          <View className="mt-3 gap-3">
            <Button
              title="Ket noi nguoi than"
              onPress={() => Alert.alert('Ket noi', 'Chuyen den man hinh ket noi QR')}
              variant="outline"
              icon={<Ionicons name="qr-code-outline" size={18} color="#0056D2" />}
            />
            {MOCK_PAIRED ? (
              <Button
                title="Huy ket noi"
                onPress={handleDisconnect}
                variant="outline"
                className="border-error"
                icon={<Ionicons name="close-circle-outline" size={18} color="#BA1A1A" />}
              />
            ) : null}
          </View>
        </Animated.View>

        {/* ---- Bao mat Section ---- */}
        <SectionHeader title="Bao mat" delay={250} />
        <Animated.View entering={FadeInDown.delay(300).duration(300)} className="px-5">
          <Card variant="outlined" className="px-5 py-2">
            <ToggleRow
              label="Dang nhap sinh trac hoc"
              value={securityToggles.biometric}
              onToggle={() => handleSecurityToggle('biometric')}
            />
            <Divider />
            <ToggleRow
              label="Thong bao day"
              value={securityToggles.pushNotifications}
              onToggle={() => handleSecurityToggle('pushNotifications')}
            />
            <Divider />
            <ToggleRow
              label="Che do tuong phan cao"
              value={securityToggles.highContrast}
              onToggle={() => handleSecurityToggle('highContrast')}
            />
          </Card>
        </Animated.View>

        {/* ---- Giam sat Section ---- */}
        <SectionHeader title="Giam sat" delay={350} />
        <Animated.View entering={FadeInDown.delay(400).duration(300)} className="px-5">
          <Card variant="outlined" className="px-5 py-2">
            <ToggleRow
              label="Giam sat SMS"
              value={monitorToggles.sms}
              onToggle={() => handleMonitorToggle('sms')}
            />
            <Divider />
            <ToggleRow
              label="Kiem tra lien ket"
              value={monitorToggles.url}
              onToggle={() => handleMonitorToggle('url')}
            />
            <Divider />
            <ToggleRow
              label="Phat hien noi dung dang ngo"
              value={monitorToggles.suspiciousContent}
              onToggle={() => handleMonitorToggle('suspiciousContent')}
            />
          </Card>
        </Animated.View>

        {/* ---- Tro nang Section ---- */}
        <SectionHeader title="Tro nang" delay={450} />
        <Animated.View entering={FadeInDown.delay(500).duration(300)} className="px-5">
          <Card variant="outlined" className="px-5 py-2">
            <FontSizeControl />
            <Divider />
            <ToggleRow
              label="Doc canh bao bang giong noi"
              value={accessibilityToggles.tts}
              onToggle={() => handleAccessibilityToggle('tts')}
            />
            <Divider />
            <ToggleRow
              label="Rung khi canh bao"
              value={accessibilityToggles.vibration}
              onToggle={() => handleAccessibilityToggle('vibration')}
            />
          </Card>
        </Animated.View>

        {/* ---- Ve ung dung Section ---- */}
        <SectionHeader title="Ve ung dung" delay={550} />
        <Animated.View entering={FadeInDown.delay(600).duration(300)} className="px-5">
          <Card variant="outlined" className="px-5 py-2">
            <SettingRow
              icon="information-circle-outline"
              label="Phien ban"
              value="1.0.0"
            />
            <Divider />
            <SettingRow
              icon="shield-checkmark-outline"
              label="Chinh sach bao mat"
              onPress={() => {}}
            />
            <Divider />
            <SettingRow
              icon="document-text-outline"
              label="Dieu khoan su dung"
              onPress={() => {}}
            />
          </Card>
        </Animated.View>

        {/* ---- Logout ---- */}
        <Animated.View entering={FadeInDown.delay(650).duration(300)} className="px-5 pb-12 pt-8">
          <Button
            title="Dang xuat"
            onPress={handleLogout}
            variant="danger"
            icon={<Ionicons name="log-out-outline" size={20} color="#FFFFFF" />}
          />
        </Animated.View>
      </ScrollView>
    </SafeScreen>
  );
}
