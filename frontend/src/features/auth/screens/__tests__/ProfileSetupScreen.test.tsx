import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { ProfileSetupScreen } from '../ProfileSetupScreen';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
const mockSetProfile = jest.fn();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
}));

jest.mock('@/core/providers/AuthProvider', () => ({
  useAuth: () => ({
    signInWithOtp: jest.fn(),
    verifyOtp: jest.fn(),
    signInWithPassword: jest.fn(),
    signUp: jest.fn(),
    setProfile: mockSetProfile,
    user: { id: 'test-user-id', phone: '+84912345678' },
    session: { access_token: 'test-token' },
    loading: false,
    profile: null,
    signOut: jest.fn(),
  }),
}));

jest.mock('@/shared/lib/api', () => ({
  updateProfile: jest.fn().mockResolvedValue({
    id: 'test-user-id',
    name: 'Test',
    role: 'elder',
    phone: null,
    avatar_url: null,
    created_at: new Date().toISOString(),
  }),
}));

describe('ProfileSetupScreen', () => {
  const defaultProps = {
    navigation: { navigate: mockNavigate, goBack: mockGoBack } as any,
    route: {
      key: 'ProfileSetup',
      name: 'ProfileSetup' as const,
      params: undefined,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders setup title', () => {
    render(<ProfileSetupScreen {...defaultProps} />);
    expect(screen.getByText('Thiết lập hồ sơ')).toBeTruthy();
  });

  it('renders name input', () => {
    render(<ProfileSetupScreen {...defaultProps} />);
    expect(screen.getByText('Họ và tên')).toBeTruthy();
  });

  it('renders role options', () => {
    render(<ProfileSetupScreen {...defaultProps} />);
    expect(screen.getByText('Người cao tuổi')).toBeTruthy();
    expect(screen.getByText('Người giám hộ')).toBeTruthy();
  });

  it('can select elder role', () => {
    render(<ProfileSetupScreen {...defaultProps} />);
    fireEvent.press(screen.getByText('Người cao tuổi'));
    expect(screen.getByText('Người cao tuổi')).toBeTruthy();
  });

  it('renders complete button', () => {
    render(<ProfileSetupScreen {...defaultProps} />);
    expect(screen.getByText('Hoàn thành')).toBeTruthy();
  });
});
