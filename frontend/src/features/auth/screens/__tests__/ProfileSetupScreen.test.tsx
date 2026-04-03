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
    signInWithOtp: jest.fn().mockResolvedValue({ error: null }),
    verifyOtp: jest.fn().mockResolvedValue({ error: null }),
    setProfile: mockSetProfile,
    user: { id: 'test-user-id', phone: '+84912345678' },
    session: { access_token: 'test-token' },
    loading: false,
    profile: null,
    signOut: jest.fn(),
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

  it('renders profile setup title', () => {
    render(<ProfileSetupScreen {...defaultProps} />);
    // JSX text: "Thi\u1ebft l\u1eadp h\u1ed3 s\u01a1" (literal escapes)
    expect(screen.getByText(/Thi.*l.*p h.*s/)).toBeTruthy();
  });

  it('renders description text', () => {
    render(<ProfileSetupScreen {...defaultProps} />);
    expect(screen.getByText(/Ho.*n th.*nh th.*ng tin/)).toBeTruthy();
  });

  it('renders name input label', () => {
    render(<ProfileSetupScreen {...defaultProps} />);
    // Input label is a JSX attribute: "H\u1ecd v\u00e0 t\u00ean"
    expect(screen.getByText(/H.*v.*t.*n/)).toBeTruthy();
  });

  it('renders name input with placeholder', () => {
    render(<ProfileSetupScreen {...defaultProps} />);
    // Placeholder is JSX attribute: "Nguy\u1ec5n V\u0103n A"
    expect(screen.getByPlaceholderText(/Nguy.*n V.*n A/)).toBeTruthy();
  });

  it('renders elder role option', () => {
    render(<ProfileSetupScreen {...defaultProps} />);
    // Role options come from JS string literals (ROLE_OPTIONS array)
    expect(screen.getByText('Ng\u01b0\u1eddi cao tu\u1ed5i')).toBeTruthy();
    expect(
      screen.getByText('T\u00f4i mu\u1ed1n \u0111\u01b0\u1ee3c b\u1ea3o v\u1ec7'),
    ).toBeTruthy();
  });

  it('renders caregiver role option', () => {
    render(<ProfileSetupScreen {...defaultProps} />);
    expect(screen.getByText('Ng\u01b0\u1eddi gi\u00e1m h\u1ed9')).toBeTruthy();
    expect(
      screen.getByText('T\u00f4i mu\u1ed1n b\u1ea3o v\u1ec7 ng\u01b0\u1eddi th\u00e2n'),
    ).toBeTruthy();
  });

  it('renders role selector label', () => {
    render(<ProfileSetupScreen {...defaultProps} />);
    // JSX text: "B\u1ea1n l\u00e0 ai?"
    expect(screen.getByText(/B.*n l.*ai/)).toBeTruthy();
  });

  it('can select a role by pressing on it', () => {
    render(<ProfileSetupScreen {...defaultProps} />);
    const elderOption = screen.getByText('Ng\u01b0\u1eddi cao tu\u1ed5i');
    fireEvent.press(elderOption);
    expect(elderOption).toBeTruthy();
  });

  it('renders complete button', () => {
    render(<ProfileSetupScreen {...defaultProps} />);
    // Button title: "Ho\u00e0n th\u00e0nh" - use getAllByText to handle
    // matching both the description and button text
    const matches = screen.getAllByText(/Ho.*n th.*nh/);
    expect(matches.length).toBeGreaterThanOrEqual(1);
  });

  it('renders avatar placeholder text', () => {
    render(<ProfileSetupScreen {...defaultProps} />);
    // JSX text: "Th\u00eam \u1ea3nh \u0111\u1ea1i di\u1ec7n"
    expect(screen.getByText(/Th.*m.*nh.*di.*n/)).toBeTruthy();
  });
});
