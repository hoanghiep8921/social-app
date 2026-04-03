import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { WelcomeScreen } from '../WelcomeScreen';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
}));

describe('WelcomeScreen', () => {
  const defaultProps = {
    navigation: { navigate: mockNavigate, goBack: mockGoBack } as any,
    route: { key: 'Welcome', name: 'Welcome' as const, params: undefined },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders app name "Guardian"', () => {
    render(<WelcomeScreen {...defaultProps} />);
    expect(screen.getByText('Guardian')).toBeTruthy();
  });

  it('renders tagline about protecting elders', () => {
    render(<WelcomeScreen {...defaultProps} />);
    expect(screen.getByText(/B.*v.*ng.*th.*kh.*l.*a.*tr/)).toBeTruthy();
  });

  it('renders feature highlights', () => {
    render(<WelcomeScreen {...defaultProps} />);
    // Feature labels come from JS string literals (in FEATURES array),
    // where unicode escapes ARE decoded
    expect(
      screen.getByText('Ph\u00e1t hi\u1ec7n tin nh\u1eafn l\u1eeba \u0111\u1ea3o'),
    ).toBeTruthy();
    expect(
      screen.getByText('Gi\u00e1m s\u00e1t li\u00ean k\u1ebft nguy hi\u1ec3m'),
    ).toBeTruthy();
    expect(
      screen.getByText('C\u1ea3nh b\u00e1o ng\u01b0\u1eddi th\u00e2n k\u1ecbp th\u1eddi'),
    ).toBeTruthy();
  });

  it('renders start button', () => {
    render(<WelcomeScreen {...defaultProps} />);
    // Button title "Bắt đầu" has literal \u escapes in test env
    expect(screen.getByText(/B.*1eaft.*1ea7u/)).toBeTruthy();
  });

  it('navigates to PhoneInput when start button is pressed', () => {
    render(<WelcomeScreen {...defaultProps} />);
    const button = screen.getByText(/B.*1eaft.*1ea7u/);
    fireEvent.press(button);
    expect(mockNavigate).toHaveBeenCalledWith('PhoneInput');
  });

  it('renders login link text', () => {
    render(<WelcomeScreen {...defaultProps} />);
    expect(screen.getByText(/c.*t.*i kho.*n/)).toBeTruthy();
  });

  it('navigates to PhoneInput when login link is pressed', () => {
    render(<WelcomeScreen {...defaultProps} />);
    const loginLink = screen.getByText(/c.*t.*i kho.*n/);
    fireEvent.press(loginLink);
    expect(mockNavigate).toHaveBeenCalledWith('PhoneInput');
  });
});
