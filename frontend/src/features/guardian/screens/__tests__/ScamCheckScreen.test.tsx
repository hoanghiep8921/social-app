import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { ScamCheckScreen } from '../ScamCheckScreen';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
}));

describe('ScamCheckScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders headline "Kiem tra lua dao"', () => {
    render(<ScamCheckScreen />);
    expect(screen.getByText('Kiem tra lua dao')).toBeTruthy();
  });

  it('renders input area label', () => {
    render(<ScamCheckScreen />);
    expect(screen.getByText('Noi dung can kiem tra')).toBeTruthy();
  });

  it('renders input placeholder text', () => {
    render(<ScamCheckScreen />);
    expect(
      screen.getByPlaceholderText(
        'Dan tin nhan hoac lien ket can kiem tra...',
      ),
    ).toBeTruthy();
  });

  it('renders check button "Kiem tra ngay"', () => {
    render(<ScamCheckScreen />);
    expect(screen.getByText('Kiem tra ngay')).toBeTruthy();
  });

  it('renders quick check section', () => {
    render(<ScamCheckScreen />);
    expect(screen.getByText('Kiem tra nhanh')).toBeTruthy();
    expect(screen.getByText('SMS gan day')).toBeTruthy();
    expect(screen.getByText('Tu clipboard')).toBeTruthy();
  });

  it('renders history section title', () => {
    render(<ScamCheckScreen />);
    expect(screen.getByText('Lich su kiem tra')).toBeTruthy();
  });

  it('renders history items', () => {
    render(<ScamCheckScreen />);
    expect(
      screen.getByText('BIDV thong bao tai khoan cua ban bi khoa...'),
    ).toBeTruthy();
    expect(
      screen.getByText('Viettel: Tai khoan da duoc nap 100,000d'),
    ).toBeTruthy();
    expect(
      screen.getByText('https://banking-vn.xyz/login'),
    ).toBeTruthy();
  });

  it('fills input when quick SMS button is pressed', () => {
    render(<ScamCheckScreen />);
    const smsButton = screen.getByText('SMS gan day');
    fireEvent.press(smsButton);
    const input = screen.getByPlaceholderText(
      'Dan tin nhan hoac lien ket can kiem tra...',
    );
    expect(input.props.value).toBe(
      'BIDV thong bao tai khoan cua ban bi khoa. Truy cap link de mo khoa: bit.ly/bidv-unlock',
    );
  });

  it('fills input when clipboard button is pressed', () => {
    render(<ScamCheckScreen />);
    const clipboardButton = screen.getByText('Tu clipboard');
    fireEvent.press(clipboardButton);
    const input = screen.getByPlaceholderText(
      'Dan tin nhan hoac lien ket can kiem tra...',
    );
    expect(input.props.value).toBe('https://banking-vn.xyz/login');
  });
});
