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

  it('renders app name', () => {
    render(<WelcomeScreen {...defaultProps} />);
    expect(screen.getByText('Guardian')).toBeTruthy();
  });

  it('renders feature highlights', () => {
    render(<WelcomeScreen {...defaultProps} />);
    expect(screen.getByText('Phát hiện tin nhắn lừa đảo')).toBeTruthy();
    expect(screen.getByText('Giám sát liên kết nguy hiểm')).toBeTruthy();
    expect(screen.getByText('Cảnh báo người thân kịp thời')).toBeTruthy();
  });

  it('renders start button', () => {
    render(<WelcomeScreen {...defaultProps} />);
    expect(screen.getByText('Bắt đầu')).toBeTruthy();
  });

  it('navigates to PhoneInput when start button pressed', () => {
    render(<WelcomeScreen {...defaultProps} />);
    fireEvent.press(screen.getByText('Bắt đầu'));
    expect(mockNavigate).toHaveBeenCalledWith('PhoneInput');
  });
});
