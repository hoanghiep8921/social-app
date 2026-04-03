import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { OTPVerifyScreen } from '../OTPVerifyScreen';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
}));

jest.mock('@/core/providers/AuthProvider', () => ({
  useAuth: () => ({
    signInWithOtp: jest.fn().mockResolvedValue({ error: null }),
    verifyOtp: jest.fn().mockResolvedValue({ error: null }),
    setProfile: jest.fn(),
    user: null,
    session: null,
    loading: false,
    profile: null,
    signOut: jest.fn(),
  }),
}));

describe('OTPVerifyScreen', () => {
  const mockPhone = '+84912345678';

  const defaultProps = {
    navigation: { navigate: mockNavigate, goBack: mockGoBack } as any,
    route: {
      key: 'OTPVerify',
      name: 'OTPVerify' as const,
      params: { phone: mockPhone },
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders OTP title', () => {
    render(<OTPVerifyScreen {...defaultProps} />);
    // JSX text: "X\u00e1c minh OTP"
    expect(screen.getByText(/X.*c minh OTP/)).toBeTruthy();
  });

  it('renders instruction text with phone number', () => {
    render(<OTPVerifyScreen {...defaultProps} />);
    // JSX text: "Nh\u1eadp m\u00e3 6 s\u1ed1 \u0111\u00e3 g\u1eedi \u0111\u1ebfn {phone}"
    expect(screen.getByText(new RegExp(`Nh.*p m.*6 s.*${mockPhone.replace('+', '\\+')}`))).toBeTruthy();
  });

  it('renders 6 OTP input boxes', () => {
    render(<OTPVerifyScreen {...defaultProps} />);
    const inputs = screen.getAllByDisplayValue('');
    expect(inputs.length).toBeGreaterThanOrEqual(6);
  });

  it('shows countdown timer text', () => {
    render(<OTPVerifyScreen {...defaultProps} />);
    // JSX text: "G\u1eedi l\u1ea1i m\u00e3 sau {countdown}s"
    expect(screen.getByText(/G.*i l.*i m.*sau \d+s/)).toBeTruthy();
  });

  it('renders confirm button', () => {
    render(<OTPVerifyScreen {...defaultProps} />);
    // Button title: "X\u00e1c nh\u1eadn" (JSX attribute)
    expect(screen.getByText(/X.*c nh.*n/)).toBeTruthy();
  });
});
