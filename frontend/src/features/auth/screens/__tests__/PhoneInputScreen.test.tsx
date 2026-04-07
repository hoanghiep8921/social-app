import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { PhoneInputScreen } from '../PhoneInputScreen';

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

describe('PhoneInputScreen (Email Auth)', () => {
  const defaultProps = {
    navigation: { navigate: mockNavigate, goBack: mockGoBack } as any,
    route: { key: 'PhoneInput', name: 'PhoneInput' as const, params: undefined },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders login title', () => {
    render(<PhoneInputScreen {...defaultProps} />);
    expect(screen.getByText('Đăng nhập')).toBeTruthy();
  });

  it('renders email input', () => {
    render(<PhoneInputScreen {...defaultProps} />);
    expect(screen.getByText('Email')).toBeTruthy();
  });

  it('renders password input', () => {
    render(<PhoneInputScreen {...defaultProps} />);
    expect(screen.getByText('Mật khẩu')).toBeTruthy();
  });

  it('renders toggle to sign up', () => {
    render(<PhoneInputScreen {...defaultProps} />);
    expect(screen.getByText(/Chưa có tài khoản/)).toBeTruthy();
  });
});
