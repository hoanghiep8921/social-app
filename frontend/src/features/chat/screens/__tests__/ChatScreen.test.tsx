import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { ChatScreen } from '../ChatScreen';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
}));

describe('ChatScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders chat header with elder name "Ba Nguyen Thi Lan"', () => {
    render(<ChatScreen />);
    expect(screen.getByText('Ba Nguyen Thi Lan')).toBeTruthy();
  });

  it('renders online status "Dang hoat dong"', () => {
    render(<ChatScreen />);
    expect(screen.getByText('Dang hoat dong')).toBeTruthy();
  });

  it('renders message bubbles', () => {
    render(<ChatScreen />);
    expect(
      screen.getByText('Con oi, co tin nhan la gui den dien thoai me'),
    ).toBeTruthy();
    expect(
      screen.getByText(
        'Me dung bam vao link do nhe, con se kiem tra ngay',
      ),
    ).toBeTruthy();
    expect(
      screen.getByText('Cam on con nhe'),
    ).toBeTruthy();
  });

  it('renders message timestamps', () => {
    render(<ChatScreen />);
    expect(screen.getByText('14:20')).toBeTruthy();
    expect(screen.getByText('14:21')).toBeTruthy();
  });

  it('renders input bar with placeholder', () => {
    render(<ChatScreen />);
    expect(
      screen.getByPlaceholderText('Nhap tin nhan...'),
    ).toBeTruthy();
  });

  it('renders quick reply pills', () => {
    render(<ChatScreen />);
    expect(screen.getByText('Me khoe khong?')).toBeTruthy();
    expect(screen.getByText('Con se kiem tra ngay')).toBeTruthy();
    expect(screen.getByText('Dung lo, an toan roi a')).toBeTruthy();
  });

  it('fills input when quick reply is pressed', () => {
    render(<ChatScreen />);
    const quickReply = screen.getByText('Me khoe khong?');
    fireEvent.press(quickReply);
    const input = screen.getByPlaceholderText('Nhap tin nhan...');
    expect(input.props.value).toBe('Me khoe khong?');
  });

  it('renders weekly summary section', () => {
    render(<ChatScreen />);
    expect(screen.getByText('Bao cao tuan')).toBeTruthy();
    expect(screen.getByText('25/03 - 31/03/2026')).toBeTruthy();
  });

  it('renders weekly stat cards', () => {
    render(<ChatScreen />);
    expect(screen.getByText('Tong canh bao')).toBeTruthy();
    expect(screen.getByText('SMS lua dao')).toBeTruthy();
    expect(screen.getByText('URL nguy hiem')).toBeTruthy();
    expect(screen.getByText('Noi dung dang ngo')).toBeTruthy();
  });

  it('renders risk level breakdown', () => {
    render(<ChatScreen />);
    expect(screen.getByText('Muc do rui ro')).toBeTruthy();
    expect(screen.getByText('Cao')).toBeTruthy();
    expect(screen.getByText('Trung binh')).toBeTruthy();
    expect(screen.getByText('Thap')).toBeTruthy();
  });

  it('renders "Xem bao cao tuan truoc" button', () => {
    render(<ChatScreen />);
    expect(screen.getByText('Xem bao cao tuan truoc')).toBeTruthy();
  });
});
