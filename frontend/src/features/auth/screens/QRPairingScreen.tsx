import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, View, Text, Alert, Share, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import QRCodeSvg from 'react-native-qrcode-svg';
import { CameraView, useCameraPermissions } from 'expo-camera';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import {
  SafeScreen,
  HeadlineText,
  BodyText,
  LabelText,
  Card,
  Button,
  Input,
} from '@/shared/ui';
import { createPairingToken, acceptPairing } from '@/shared/lib/api';

// ---------- Timer ----------

function useCountdown(initialSeconds: number, active: boolean) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (!active) { setSeconds(initialSeconds); return; }
    const interval = setInterval(() => {
      setSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [active, initialSeconds]);

  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

// ---------- Create Code Tab (with QR) ----------

function CreateCodeTab({ code, loading, error, timerDisplay, isWaiting, onGenerate, onShare }: {
  code: string | null;
  loading: boolean;
  error: string | null;
  timerDisplay: string;
  isWaiting: boolean;
  onGenerate: () => void;
  onShare: () => void;
}) {
  return (
    <Animated.View entering={FadeIn.duration(300)} className="flex-1 items-center px-5 pt-6">
      <HeadlineText className="text-center">Tạo mã kết nối</HeadlineText>
      <BodyText className="mt-2 text-center text-on-surface-variant">
        Cho người thân quét mã QR hoặc nhập mã bên dưới
      </BodyText>

      {/* QR Code */}
      <View className="my-6">
        {loading ? (
          <View className="h-52 w-52 items-center justify-center rounded-3xl bg-surface-container">
            <ActivityIndicator size="large" color="#0056D2" />
            <BodyText className="mt-3 text-on-surface-variant">Đang tạo mã...</BodyText>
          </View>
        ) : code ? (
          <View style={{ alignItems: 'center', borderRadius: 24, backgroundColor: '#FFFFFF', padding: 20, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 }}>
            <QRCodeSvg
              value={code}
              size={180}
              color="#1C1B1F"
              backgroundColor="#FFFFFF"
            />
          </View>
        ) : error ? (
          <View className="h-52 w-52 items-center justify-center rounded-3xl bg-error-container">
            <Ionicons name="alert-circle" size={40} color="#BA1A1A" />
            <BodyText className="mt-2 text-center text-error">{error}</BodyText>
          </View>
        ) : null}
      </View>

      {/* Code text */}
      {code ? (
        <Card variant="outlined" className="w-full items-center px-5 py-4">
          <LabelText className="mb-1">Mã kết nối</LabelText>
          <Text className="font-lexend-bold text-headline-sm tracking-[6px] text-primary">
            {code}
          </Text>
        </Card>
      ) : null}

      {/* Timer */}
      {isWaiting && code ? (
        <View className="mt-3 flex-row items-center">
          <Ionicons name="time-outline" size={16} color="#74777F" />
          <LabelText className="ml-1.5 text-label-sm">Hết hạn sau {timerDisplay}</LabelText>
        </View>
      ) : null}

      {/* Buttons */}
      <View className="mt-6 w-full gap-3">
        {code ? (
          <Button
            title="Chia sẻ mã"
            onPress={onShare}
            icon={<Ionicons name="share-outline" size={18} color="#FFFFFF" />}
          />
        ) : null}
        <Button
          title={code ? 'Tạo mã mới' : 'Tạo mã'}
          onPress={onGenerate}
          variant={code ? 'outline' : 'primary'}
          loading={loading}
        />
      </View>
    </Animated.View>
  );
}

// ---------- Enter Code Tab (with QR Scanner) ----------

function EnterCodeTab({ onSuccess }: { onSuccess: () => void }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  const handlePair = useCallback(async (pairCode: string) => {
    if (pairCode.trim().length < 3) return;
    setLoading(true);
    setError(null);
    try {
      const result = await acceptPairing(pairCode.trim());
      Alert.alert(
        'Kết nối thành công!',
        `Đã kết nối với ${result.paired_with?.name ?? 'người thân'}`,
        [{ text: 'OK', onPress: onSuccess }],
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể kết nối';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [onSuccess]);

  const handleBarCodeScanned = useCallback(({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);
    setScanning(false);
    setCode(data);
    handlePair(data);
  }, [scanned, handlePair]);

  const handleStartScan = useCallback(async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert('Cần quyền camera', 'Vui lòng cho phép truy cập camera để quét mã QR.');
        return;
      }
    }
    setScanned(false);
    setScanning(true);
  }, [permission, requestPermission]);

  return (
    <Animated.View entering={FadeIn.duration(300)} className="flex-1 px-5 pt-6">
      <HeadlineText className="text-center">Nhập mã kết nối</HeadlineText>
      <BodyText className="mt-2 text-center text-on-surface-variant">
        Quét mã QR hoặc nhập mã từ người thân
      </BodyText>

      {/* QR Scanner */}
      {scanning ? (
        <Animated.View entering={FadeIn.duration(300)} className="my-6 overflow-hidden rounded-3xl" style={{ height: 280 }}>
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={handleBarCodeScanned}
          />
          {/* Overlay */}
          <View className="absolute inset-0 items-center justify-center">
            <View className="h-48 w-48 rounded-2xl border-4 border-white/80" />
          </View>
          <Pressable
            onPress={() => setScanning(false)}
            className="absolute right-3 top-3 h-10 w-10 items-center justify-center rounded-full bg-black/50"
          >
            <Ionicons name="close" size={22} color="#FFFFFF" />
          </Pressable>
        </Animated.View>
      ) : (
        <Pressable
          onPress={handleStartScan}
          className="my-6 h-48 items-center justify-center rounded-3xl border-2 border-dashed border-primary/30 bg-primary-container/30"
        >
          <View className="h-16 w-16 items-center justify-center rounded-full bg-primary-container">
            <Ionicons name="qr-code" size={32} color="#0056D2" />
          </View>
          <BodyText className="mt-3 text-primary">Bấm để quét mã QR</BodyText>
        </Pressable>
      )}

      {/* Divider */}
      <View className="flex-row items-center px-4 pb-4">
        <View className="h-px flex-1 bg-outline-variant" />
        <LabelText className="mx-4">hoặc nhập mã</LabelText>
        <View className="h-px flex-1 bg-outline-variant" />
      </View>

      {/* Manual code input */}
      <Input
        label="Mã kết nối"
        placeholder="VD: A1B2C3"
        value={code}
        onChangeText={(text) => setCode(text.toUpperCase())}
        autoCapitalize="characters"
        containerClassName="mb-4"
      />
      {error ? (
        <BodyText className="mb-3 text-error">{error}</BodyText>
      ) : null}
      <Button
        title="Kết nối"
        onPress={() => handlePair(code)}
        loading={loading}
        disabled={code.trim().length < 3}
        icon={<Ionicons name="people" size={18} color="#FFFFFF" />}
      />
    </Animated.View>
  );
}

// ---------- Tab selector ----------

function TabSelector({ activeTab, onChangeTab }: { activeTab: 'create' | 'enter'; onChangeTab: (tab: 'create' | 'enter') => void }) {
  const [tabWidth, setTabWidth] = useState(0);
  const indicatorX = useSharedValue(activeTab === 'create' ? 0 : 1);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(indicatorX.get() * tabWidth, { damping: 70, stiffness: 800 }) }],
    width: tabWidth > 0 ? tabWidth : '50%',
  }));

  const handleSelect = (tab: 'create' | 'enter') => {
    indicatorX.set(tab === 'create' ? 0 : 1);
    onChangeTab(tab);
  };

  return (
    <View
      className="mx-5 flex-row rounded-2xl bg-surface-container p-1.5"
      onLayout={(e) => {
        const containerWidth = e.nativeEvent.layout.width - 12;
        setTabWidth(containerWidth / 2);
      }}
    >
      <Animated.View
        style={indicatorStyle}
        className="absolute bottom-1.5 left-1.5 top-1.5 rounded-xl bg-primary shadow-sm"
      />
      <Pressable
        onPress={() => handleSelect('create')}
        className="min-h-[48px] flex-1 flex-row items-center justify-center rounded-xl gap-2"
      >
        <Ionicons name="qr-code" size={16} color={activeTab === 'create' ? '#FFFFFF' : '#44464F'} />
        <Text className={`font-lexend-semibold text-label-lg ${activeTab === 'create' ? 'text-white' : 'text-on-surface-variant'}`}>
          Tạo mã
        </Text>
      </Pressable>
      <Pressable
        onPress={() => handleSelect('enter')}
        className="min-h-[48px] flex-1 flex-row items-center justify-center rounded-xl gap-2"
      >
        <Ionicons name="scan" size={16} color={activeTab === 'enter' ? '#FFFFFF' : '#44464F'} />
        <Text className={`font-lexend-semibold text-label-lg ${activeTab === 'enter' ? 'text-white' : 'text-on-surface-variant'}`}>
          Quét / Nhập mã
        </Text>
      </Pressable>
    </View>
  );
}

// ---------- Main screen ----------

export function QRPairingScreen() {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState<'create' | 'enter'>('create');

  // Pairing code state — persists across tab switches
  const [code, setCode] = useState<string | null>(null);
  const [codeLoading, setCodeLoading] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [codeWaiting, setCodeWaiting] = useState(false);
  const codeTimerDisplay = useCountdown(600, codeWaiting);

  const handleGenerateCode = useCallback(async () => {
    setCodeLoading(true);
    setCodeError(null);
    try {
      const result = await createPairingToken();
      setCode(result.token);
      setCodeWaiting(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể tạo mã';
      console.error('Create pairing error:', err);
      setCodeError(msg);
    } finally {
      setCodeLoading(false);
    }
  }, []);

  const handleShareCode = useCallback(async () => {
    if (!code) return;
    await Share.share({
      message: `Mã kết nối Guardian: ${code}\nNhập mã này trong app Guardian để kết nối bảo vệ.`,
    });
  }, [code]);

  // Auto-generate on first mount
  useEffect(() => {
    if (!code && !codeLoading) handleGenerateCode();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSuccess = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  return (
    <SafeScreen edges={['bottom']}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Tab selector */}
        <Animated.View entering={FadeInDown.duration(300)} className="pt-4">
          <TabSelector activeTab={activeTab} onChangeTab={setActiveTab} />
        </Animated.View>

        {/* Tab content */}
        {activeTab === 'create' ? (
          <CreateCodeTab
            code={code}
            loading={codeLoading}
            error={codeError}
            timerDisplay={codeTimerDisplay}
            isWaiting={codeWaiting}
            onGenerate={handleGenerateCode}
            onShare={handleShareCode}
          />
        ) : (
          <EnterCodeTab onSuccess={handleSuccess} />
        )}



        <View className="h-8" />
      </ScrollView>
    </SafeScreen>
  );
}
