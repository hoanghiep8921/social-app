export const colors = {
  primary: {
    DEFAULT: '#0056D2',
    light: '#D6E3FF',
    dark: '#00356E',
    container: '#D6E3FF',
    onContainer: '#001B3E',
  },
  secondary: {
    DEFAULT: '#1B6D24',
    light: '#A1F5A0',
    dark: '#004E10',
    container: '#A1F5A0',
    onContainer: '#002204',
  },
  tertiary: {
    DEFAULT: '#845500',
    light: '#FFDEA4',
    dark: '#6A4400',
    container: '#FFDEA4',
    onContainer: '#2A1700',
  },
  error: {
    DEFAULT: '#BA1A1A',
    light: '#FFDAD6',
    container: '#FFDAD6',
    onContainer: '#410002',
  },
  surface: {
    DEFAULT: '#FAF8FF',
    dim: '#DAD8E0',
    container: '#EDEDF7',
    containerLow: '#F2F3FD',
    containerLowest: '#FFFFFF',
    containerHigh: '#E8E7F1',
    containerHighest: '#E2E1EB',
  },
  onSurface: {
    DEFAULT: '#191B22',
    variant: '#44464F',
  },
  outline: {
    DEFAULT: '#74777F',
    variant: '#C3C6D6',
  },
} as const;

export const typography = {
  displayLarge: { fontSize: 57, lineHeight: 64, fontFamily: 'Lexend_700Bold' },
  displayMedium: { fontSize: 45, lineHeight: 52, fontFamily: 'Lexend_700Bold' },
  displaySmall: { fontSize: 36, lineHeight: 44, fontFamily: 'Lexend_600SemiBold' },
  headlineLarge: { fontSize: 32, lineHeight: 40, fontFamily: 'Lexend_600SemiBold' },
  headlineMedium: { fontSize: 28, lineHeight: 36, fontFamily: 'Lexend_600SemiBold' },
  headlineSmall: { fontSize: 24, lineHeight: 32, fontFamily: 'Lexend_500Medium' },
  titleLarge: { fontSize: 22, lineHeight: 28, fontFamily: 'Lexend_500Medium' },
  titleMedium: { fontSize: 18, lineHeight: 24, fontFamily: 'Lexend_500Medium' },
  titleSmall: { fontSize: 16, lineHeight: 22, fontFamily: 'Lexend_500Medium' },
  bodyLarge: { fontSize: 18, lineHeight: 26, fontFamily: 'Lexend_400Regular' },
  bodyMedium: { fontSize: 16, lineHeight: 24, fontFamily: 'Lexend_400Regular' },
  bodySmall: { fontSize: 14, lineHeight: 20, fontFamily: 'Lexend_400Regular' },
  labelLarge: { fontSize: 16, lineHeight: 22, fontFamily: 'Lexend_500Medium' },
  labelMedium: { fontSize: 14, lineHeight: 18, fontFamily: 'Lexend_500Medium' },
  labelSmall: { fontSize: 12, lineHeight: 16, fontFamily: 'Lexend_500Medium' },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 64,
} as const;

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  '3xl': 28,
  full: 9999,
} as const;

export const riskLevelColors = {
  safe: { bg: '#A1F5A0', text: '#002204', label: 'An toan' },
  low: { bg: '#D6E3FF', text: '#001B3E', label: 'Thap' },
  medium: { bg: '#FFDEA4', text: '#2A1700', label: 'Trung binh' },
  high: { bg: '#FFDAD6', text: '#410002', label: 'Cao' },
  critical: { bg: '#BA1A1A', text: '#FFFFFF', label: 'Nguy hiem' },
} as const;

export type RiskLevel = keyof typeof riskLevelColors;

const theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  riskLevelColors,
} as const;

export default theme;
