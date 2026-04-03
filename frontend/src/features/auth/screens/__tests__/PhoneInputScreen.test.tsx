import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { PhoneInputScreen } from '../PhoneInputScreen';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
const mockSignInWithOtp = jest.fn().mockResolvedValue({ error: null });

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
}));

jest.mock('@/core/providers/AuthProvider', () => ({
  useAuth: () => ({
    signInWithOtp: mockSignInWithOtp,
    verifyOtp: jest.fn().mockResolvedValue({ error: null }),
    setProfile: jest.fn(),
    user: null,
    session: null,
    loading: false,
    profile: null,
    signOut: jest.fn(),
  }),
}));

describe('PhoneInputScreen', () => {
  const defaultProps = {
    navigation: { navigate: mockNavigate, goBack: mockGoBack } as any,
    route: { key: 'PhoneInput', name: 'PhoneInput' as const, params: undefined },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders headline text', () => {
    render(<PhoneInputScreen {...defaultProps} />);
    // JSX text: "Nh\u1eadp s\u1ed1 \u0111i\u1ec7n tho\u1ea1i"
    expect(screen.getByText(/Nh.*p s.*i.*n tho.*i/)).toBeTruthy();
  });

  it('renders description text', () => {
    render(<PhoneInputScreen {...defaultProps} />);
    // JSX text with unicode escapes
    expect(screen.getByText(/Ch.*ng t.*i s.*g.*i m.*x.*c minh/)).toBeTruthy();
  });

  it('renders country code "+84"', () => {
    render(<PhoneInputScreen {...defaultProps} />);
    expect(screen.getByText('+84')).toBeTruthy();
  });

  it('renders phone input with placeholder', () => {
    render(<PhoneInputScreen {...defaultProps} />);
    expect(screen.getByPlaceholderText('912 345 678')).toBeTruthy();
  });

  it('renders continue button', () => {
    render(<PhoneInputScreen {...defaultProps} />);
    // Button title: "Ti\u1ebfp t\u1ee5c" (JSX attribute)
    expect(screen.getByText(/Ti.*p t.*c/)).toBeTruthy();
  });

  it('does not call signInWithOtp when phone is empty', () => {
    render(<PhoneInputScreen {...defaultProps} />);
    const button = screen.getByText(/Ti.*p t.*c/);
    fireEvent.press(button);
    expect(mockSignInWithOtp).not.toHaveBeenCalled();
  });

  it('does not call signInWithOtp when phone is invalid', () => {
    render(<PhoneInputScreen {...defaultProps} />);
    const input = screen.getByPlaceholderText('912 345 678');
    fireEvent.changeText(input, '123');
    const button = screen.getByText(/Ti.*p t.*c/);
    fireEvent.press(button);
    expect(mockSignInWithOtp).not.toHaveBeenCalled();
  });

  it('renders example text', () => {
    render(<PhoneInputScreen {...defaultProps} />);
    // JSX text: "V\u00ed d\u1ee5: 0912 345 678"
    expect(screen.getByText(/V.*d.*: 0912 345 678/)).toBeTruthy();
  });

  it('renders phone label', () => {
    render(<PhoneInputScreen {...defaultProps} />);
    // JSX text: "S\u1ed1 \u0111i\u1ec7n tho\u1ea1i"
    expect(screen.getByText(/S.*i.*n tho.*i/)).toBeTruthy();
  });
});
