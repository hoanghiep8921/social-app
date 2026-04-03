import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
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
  Input,
  Avatar,
} from '@/shared/ui';

// ---------- Types ----------

type UserRole = 'elder' | 'caregiver';

type PairingState = 'idle' | 'waiting' | 'success';

interface PairedPerson {
  name: string;
  phone: string;
  role: UserRole;
  avatarUri?: string;
}

// ---------- Mock data ----------

const MOCK_CODE = 'ABC-123-XYZ';

const MOCK_PAIRED_PERSON: PairedPerson = {
  name: 'Nguyen Van An',
  phone: '0912 345 678',
  role: 'caregiver',
};

// ---------- Decorative QR placeholder ----------

function MockQRCode() {
  const shimmer = useSharedValue(0.6);

  useEffect(() => {
    shimmer.set(
      withRepeat(
        withSequence(
          withTiming(1, { duration: 1200 }),
          withTiming(0.6, { duration: 1200 })
        ),
        -1,
        true
      )
    );
  }, [shimmer]);

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: shimmer.get(),
  }));

  // Grid pattern to simulate a QR code
  const rows = 9;
  const cols = 9;
  const pattern = [
    [1, 1, 1, 0, 1, 0, 1, 1, 1],
    [1, 0, 1, 0, 0, 0, 1, 0, 1],
    [1, 1, 1, 0, 1, 0, 1, 1, 1],
    [0, 0, 0, 0, 1, 0, 0, 0, 0],
    [1, 0, 1, 1, 0, 1, 1, 0, 1],
    [0, 0, 0, 0, 1, 0, 0, 0, 0],
    [1, 1, 1, 0, 0, 0, 1, 1, 1],
    [1, 0, 1, 0, 1, 0, 1, 0, 1],
    [1, 1, 1, 0, 1, 0, 1, 1, 1],
  ];

  return (
    <Animated.View style={shimmerStyle} className="items-center justify-center">
      <View className="rounded-3xl border-2 border-primary/20 bg-white p-6">
        <View className="gap-[3px]">
          {pattern.map((row, ri) => (
            <View key={ri} className="flex-row gap-[3px]">
              {row.map((cell, ci) => (
                <View
                  key={ci}
                  className={`h-5 w-5 rounded-[3px] ${
                    cell === 1 ? 'bg-on-surface' : 'bg-transparent'
                  }`}
                />
              ))}
            </View>
          ))}
        </View>
      </View>
    </Animated.View>
  );
}

// ---------- Camera viewfinder placeholder ----------

function CameraViewfinder() {
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.set(
      withRepeat(
        withSequence(
          withTiming(1.02, { duration: 1500 }),
          withTiming(1, { duration: 1500 })
        ),
        -1,
        true
      )
    );
  }, [pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.get() }],
  }));

  return (
    <Animated.View
      style={pulseStyle}
      className="mx-auto aspect-square w-64 items-center justify-center rounded-3xl border-2 border-dashed border-primary/40 bg-surface-container"
    >
      {/* Corner brackets */}
      <View className="absolute left-3 top-3 h-8 w-8 border-l-4 border-t-4 rounded-tl-lg border-primary" />
      <View className="absolute right-3 top-3 h-8 w-8 border-r-4 border-t-4 rounded-tr-lg border-primary" />
      <View className="absolute bottom-3 left-3 h-8 w-8 border-b-4 border-l-4 rounded-bl-lg border-primary" />
      <View className="absolute bottom-3 right-3 h-8 w-8 border-b-4 border-r-4 rounded-br-lg border-primary" />

      <Ionicons name="scan-outline" size={48} color="#0056D2" />
      <BodyText className="mt-3 text-center text-on-surface-variant">
        {'Huong camera vao\nma QR'}
      </BodyText>
    </Animated.View>
  );
}

// ---------- Success check animation ----------

function SuccessCheckmark() {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const ringScale = useSharedValue(0.5);
  const ringOpacity = useSharedValue(0);

  useEffect(() => {
    opacity.set(withTiming(1, { duration: 300 }));
    scale.set(withDelay(100, withSpring(1, { damping: 10, stiffness: 150 })));
    ringOpacity.set(withDelay(300, withTiming(1, { duration: 200 })));
    ringScale.set(withDelay(300, withSpring(1, { damping: 12, stiffness: 100 })));
  }, [scale, opacity, ringScale, ringOpacity]);

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
    opacity: opacity.get(),
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.get() }],
    opacity: ringOpacity.get(),
  }));

  return (
    <View className="items-center justify-center">
      <Animated.View
        style={ringStyle}
        className="absolute h-32 w-32 rounded-full border-4 border-secondary/30"
      />
      <Animated.View
        style={checkStyle}
        className="h-24 w-24 items-center justify-center rounded-full bg-secondary"
      >
        <Ionicons name="checkmark" size={48} color="#FFFFFF" />
      </Animated.View>
    </View>
  );
}

// ---------- Role selector ----------

interface RoleSelectorProps {
  role: UserRole;
  onChangeRole: (role: UserRole) => void;
}

function RoleSelector({ role, onChangeRole }: RoleSelectorProps) {
  const indicatorX = useSharedValue(role === 'elder' ? 0 : 1);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(indicatorX.get() * 164, { damping: 15, stiffness: 200 }) }],
  }));

  const handleSelect = (selectedRole: UserRole) => {
    indicatorX.set(selectedRole === 'elder' ? 0 : 1);
    onChangeRole(selectedRole);
  };

  return (
    <View className="mx-5 flex-row rounded-2xl bg-surface-container p-1.5">
      <Animated.View
        style={indicatorStyle}
        className="absolute bottom-1.5 left-1.5 top-1.5 w-[164px] rounded-xl bg-primary shadow-sm"
      />
      <Pressable
        onPress={() => handleSelect('elder')}
        className="min-h-[48px] flex-1 items-center justify-center rounded-xl"
      >
        <Text
          className={`font-lexend-semibold text-label-lg ${
            role === 'elder' ? 'text-white' : 'text-on-surface-variant'
          }`}
        >
          Nguoi cao tuoi
        </Text>
      </Pressable>
      <Pressable
        onPress={() => handleSelect('caregiver')}
        className="min-h-[48px] flex-1 items-center justify-center rounded-xl"
      >
        <Text
          className={`font-lexend-semibold text-label-lg ${
            role === 'caregiver' ? 'text-white' : 'text-on-surface-variant'
          }`}
        >
          Nguoi giam ho
        </Text>
      </Pressable>
    </View>
  );
}

// ---------- Timer ----------

function useCountdown(initialSeconds: number, active: boolean) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (!active) {
      setSeconds(initialSeconds);
      return;
    }
    const interval = setInterval(() => {
      setSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [active, initialSeconds]);

  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

// ---------- Elder mode ----------

interface ElderModeProps {
  onPairSuccess: () => void;
}

function ElderMode({ onPairSuccess }: ElderModeProps) {
  const [isWaiting, setIsWaiting] = useState(true);
  const timerDisplay = useCountdown(300, isWaiting);

  const handleRefresh = () => {
    setIsWaiting(false);
    setTimeout(() => setIsWaiting(true), 100);
  };

  // Demo: auto-pair after a bit (user can trigger via button)
  const handleDemoPair = useCallback(() => {
    onPairSuccess();
  }, [onPairSuccess]);

  return (
    <Animated.View entering={FadeIn.duration(400)} className="flex-1 items-center px-5 pt-6">
      <HeadlineText className="text-center">Ket noi nguoi than</HeadlineText>
      <BodyText className="mt-2 text-center text-on-surface-variant">
        Cho nguoi than quet ma QR nay de ket noi bao ve
      </BodyText>

      {/* QR Code area */}
      <View className="my-8">
        <MockQRCode />
      </View>

      {/* Pairing code */}
      <Card variant="outlined" className="w-full items-center px-5 py-4">
        <LabelText>Ma ket noi</LabelText>
        <TitleText className="mt-1 tracking-widest text-primary">{MOCK_CODE}</TitleText>
      </Card>

      {/* Timer */}
      <View className="mt-4 flex-row items-center">
        <Ionicons name="time-outline" size={18} color="#44464F" />
        <BodyText className="ml-2 text-on-surface-variant">
          Ma het han sau {timerDisplay} phut
        </BodyText>
      </View>

      {/* Buttons */}
      <View className="mt-6 w-full gap-3">
        <Button title="Tao ma moi" onPress={handleRefresh} variant="outline" />
        <Button title="Mo phong ket noi (demo)" onPress={handleDemoPair} variant="secondary" />
      </View>
    </Animated.View>
  );
}

// ---------- Caregiver mode ----------

interface CaregiverModeProps {
  onPairSuccess: () => void;
}

function CaregiverMode({ onPairSuccess }: CaregiverModeProps) {
  const [manualCode, setManualCode] = useState('');

  return (
    <Animated.View entering={FadeIn.duration(400)} className="flex-1 px-5 pt-6">
      <HeadlineText className="text-center">Quet ma ket noi</HeadlineText>
      <BodyText className="mt-2 text-center text-on-surface-variant">
        Quet ma QR tren thiet bi cua nguoi than
      </BodyText>

      {/* Camera viewfinder */}
      <View className="my-8">
        <CameraViewfinder />
      </View>

      {/* Divider */}
      <View className="flex-row items-center px-4 pb-6">
        <View className="h-px flex-1 bg-outline-variant" />
        <LabelText className="mx-4">hoac</LabelText>
        <View className="h-px flex-1 bg-outline-variant" />
      </View>

      {/* Manual code input */}
      <Input
        label="Nhap ma ket noi"
        placeholder="VD: ABC-123-XYZ"
        value={manualCode}
        onChangeText={setManualCode}
        autoCapitalize="characters"
        containerClassName="mb-4"
      />
      <Button
        title="Ket noi"
        onPress={onPairSuccess}
        disabled={manualCode.length < 3}
      />
    </Animated.View>
  );
}

// ---------- Success state ----------

interface SuccessViewProps {
  pairedPerson: PairedPerson;
  onContinue: () => void;
}

function SuccessView({ pairedPerson, onContinue }: SuccessViewProps) {
  return (
    <Animated.View
      entering={FadeIn.duration(500)}
      className="flex-1 items-center justify-center px-5"
    >
      <SuccessCheckmark />

      <HeadlineText className="mt-8 text-center text-secondary">
        Da ket noi thanh cong!
      </HeadlineText>
      <BodyText className="mt-2 text-center text-on-surface-variant">
        Ban da duoc ket noi bao ve voi nguoi than
      </BodyText>

      {/* Paired person info */}
      <Animated.View entering={FadeInDown.delay(400).duration(400)} className="mt-8 w-full">
        <Card variant="outlined" className="flex-row items-center px-5 py-5">
          <Avatar name={pairedPerson.name} size="lg" />
          <View className="ml-4 flex-1">
            <TitleText>{pairedPerson.name}</TitleText>
            <BodyText className="mt-0.5 text-on-surface-variant">
              {pairedPerson.phone}
            </BodyText>
            <View className="mt-2 self-start rounded-full bg-primary-container px-3 py-1">
              <Text className="font-lexend-medium text-label-sm text-primary-on-container">
                {pairedPerson.role === 'caregiver' ? 'Nguoi giam ho' : 'Nguoi cao tuoi'}
              </Text>
            </View>
          </View>
        </Card>
      </Animated.View>

      <View className="mt-8 w-full">
        <Button title="Tiep tuc" onPress={onContinue} />
      </View>
    </Animated.View>
  );
}

// ---------- Main screen ----------

export function QRPairingScreen() {
  const [role, setRole] = useState<UserRole>('elder');
  const [pairingState, setPairingState] = useState<PairingState>('idle');

  const handlePairSuccess = useCallback(() => {
    setPairingState('success');
  }, []);

  const handleContinue = useCallback(() => {
    // In production: navigate to main screen
    setPairingState('idle');
  }, []);

  return (
    <SafeScreen edges={['top', 'bottom']}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {pairingState !== 'success' ? (
          <>
            {/* Role selector */}
            <Animated.View entering={FadeInDown.duration(300)} className="pt-4">
              <RoleSelector role={role} onChangeRole={setRole} />
            </Animated.View>

            {/* Mode content */}
            {role === 'elder' ? (
              <ElderMode onPairSuccess={handlePairSuccess} />
            ) : (
              <CaregiverMode onPairSuccess={handlePairSuccess} />
            )}
          </>
        ) : (
          <SuccessView
            pairedPerson={MOCK_PAIRED_PERSON}
            onContinue={handleContinue}
          />
        )}

        {/* Bottom spacer */}
        <View className="h-8" />
      </ScrollView>
    </SafeScreen>
  );
}
