// Mock react-native-worklets (must come before reanimated)
jest.mock('react-native-worklets', () => ({}));

// Mock react-native-reanimated
jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View, Text, ScrollView, Pressable } = require('react-native');

  function createAnimatedComponent(comp) {
    const c = comp || View;
    const AnimatedComp = React.forwardRef((props, ref) =>
      React.createElement(c, { ...props, ref }),
    );
    AnimatedComp.displayName = `Animated(${c.displayName || c.name || 'Component'})`;
    return AnimatedComp;
  }

  const AnimatedView = createAnimatedComponent(View);
  const AnimatedText = createAnimatedComponent(Text);
  const AnimatedScrollView = createAnimatedComponent(ScrollView);
  const AnimatedPressable = createAnimatedComponent(Pressable);

  function chainable() {
    const obj = {};
    obj.duration = () => obj;
    obj.delay = () => obj;
    obj.springify = () => obj;
    obj.damping = () => obj;
    obj.stiffness = () => obj;
    obj.withInitialValues = () => obj;
    obj.withCallback = () => obj;
    return obj;
  }

  return {
    __esModule: true,
    default: {
      createAnimatedComponent,
      call: () => {},
      Value: jest.fn(),
      event: jest.fn(),
      add: jest.fn(),
      eq: jest.fn(),
      set: jest.fn(),
      cond: jest.fn(),
      interpolate: jest.fn(),
      Extrapolate: { CLAMP: 'clamp' },
      timing: jest.fn(),
      View: AnimatedView,
      Text: AnimatedText,
      ScrollView: AnimatedScrollView,
      Pressable: AnimatedPressable,
    },
    useSharedValue: (init) => ({ value: init, get: () => init, set: () => {} }),
    useAnimatedStyle: (fn) => fn(),
    useDerivedValue: (fn) => ({ value: fn() }),
    useAnimatedScrollHandler: () => () => {},
    withTiming: (val) => val,
    withSpring: (val) => val,
    withRepeat: (val) => val,
    withSequence: (val) => val,
    withDelay: (_delay, val) => val,
    interpolate: jest.fn(),
    Extrapolate: { CLAMP: 'clamp' },
    createAnimatedComponent,
    FadeIn: chainable(),
    FadeOut: chainable(),
    FadeInDown: chainable(),
    FadeInUp: chainable(),
    SlideInRight: chainable(),
    SlideOutLeft: chainable(),
    Layout: chainable(),
    Easing: {
      linear: jest.fn(),
      ease: jest.fn(),
      inOut: () => jest.fn(),
      bezier: () => jest.fn(),
    },
  };
});

// Mock expo-font
jest.mock('expo-font', () => ({
  useFonts: () => [true, null],
  isLoaded: () => true,
}));

// Mock expo-splash-screen
jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(),
  hideAsync: jest.fn(),
}));

// Mock expo-image
jest.mock('expo-image', () => ({
  Image: 'Image',
}));

// Mock expo-haptics
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
}));

// Mock expo-local-authentication
jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn().mockResolvedValue(true),
  isEnrolledAsync: jest.fn().mockResolvedValue(true),
  authenticateAsync: jest.fn().mockResolvedValue({ success: true }),
}));

// Mock @expo/vector-icons
jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
}));

// Mock @react-native-async-storage/async-storage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Mock Supabase
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => ({
    auth: {
      signInWithOtp: jest.fn(),
      verifyOtp: jest.fn(),
      getSession: jest.fn().mockResolvedValue({ data: { session: null } }),
      onAuthStateChange: jest.fn(() => ({
        data: { subscription: { unsubscribe: jest.fn() } },
      })),
      signOut: jest.fn(),
    },
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: null, error: null }),
      upsert: jest.fn().mockResolvedValue({ data: null, error: null }),
    })),
  })),
}));

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  SafeAreaProvider: ({ children }) => children,
  SafeAreaView: ({ children }) => children,
}));

// Mock NativeWind - noop
jest.mock('nativewind', () => ({
  styled: (component) => component,
}));

// Mock react-native-css-interop
jest.mock('react-native-css-interop', () => ({
  cssInterop: jest.fn(),
  remapProps: jest.fn(),
}));

// Silence console warnings in tests
const originalWarn = console.warn;
console.warn = (...args) => {
  if (
    typeof args[0] === 'string' &&
    (args[0].includes('NativeWind') || args[0].includes('Reanimated'))
  ) {
    return;
  }
  originalWarn.call(console, ...args);
};
