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
    signInWithPassword: jest.fn().mockResolvedValue({ error: null }),
    signUp: jest.fn().mockResolvedValue({ error: null }),
    setProfile: jest.fn(),
    user: null,
    session: null,
    loading: false,
    profile: null,
    signOut: jest.fn(),
  }),
}));

describe('OTPVerifyScreen', () => {
  const mockEmail = 'test@example.com';

  const defaultProps = {
    navigation: { navigate: mockNavigate, goBack: mockGoBack } as any,
    route: {
      key: 'OTPVerify',
      name: 'OTPVerify' as const,
      params: { email: mockEmail },
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders email confirmation screen', () => {
    render(<OTPVerifyScreen {...defaultProps} />);
    expect(screen.getByText(/email/i)).toBeTruthy();
  });

  it('shows the email address', () => {
    render(<OTPVerifyScreen {...defaultProps} />);
    expect(screen.getByText(new RegExp(mockEmail))).toBeTruthy();
  });
});
