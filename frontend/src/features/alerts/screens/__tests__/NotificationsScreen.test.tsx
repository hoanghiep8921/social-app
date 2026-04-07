import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { NotificationsScreen } from '../NotificationsScreen';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
}));

describe('NotificationsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders notifications title "Thong bao"', () => {
    render(<NotificationsScreen />);
    expect(screen.getByText('Thong bao')).toBeTruthy();
  });

  it('renders filter tabs', () => {
    render(<NotificationsScreen />);
    expect(screen.getByText('Tat ca')).toBeTruthy();
    expect(screen.getByText('Chua doc')).toBeTruthy();
    expect(screen.getByText('Quan trong')).toBeTruthy();
  });

  it('renders notification items with elder names', () => {
    render(<NotificationsScreen />);
    expect(screen.getAllByText('Ba Nguyen Thi Lan').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Ong Tran Van Duc').length).toBeGreaterThan(0);
  });

  it('renders notification summaries', () => {
    render(<NotificationsScreen />);
    expect(
      screen.getByText('Phat hien SMS lua dao tu so 0912xxx'),
    ).toBeTruthy();
    expect(
      screen.getByText('Lien ket nguy hiem trong tin nhan Zalo'),
    ).toBeTruthy();
  });

  it('renders unread count badge', () => {
    render(<NotificationsScreen />);
    // 3 unread notifications in mock data
    expect(screen.getByText('3')).toBeTruthy();
  });

  it('renders "Danh dau tat ca da doc" button when unread notifications exist', () => {
    render(<NotificationsScreen />);
    expect(screen.getByText('Danh dau tat ca da doc')).toBeTruthy();
  });

  it('renders notification preferences section', () => {
    render(<NotificationsScreen />);
    expect(screen.getByText('Cai dat thong bao')).toBeTruthy();
    expect(screen.getByText('SMS lua dao')).toBeTruthy();
    expect(screen.getByText('Lien ket nguy hiem')).toBeTruthy();
    expect(screen.getByText('Noi dung dang ngo')).toBeTruthy();
    expect(screen.getByText('Bao cao tuan')).toBeTruthy();
  });

  it('can switch filter tabs', () => {
    render(<NotificationsScreen />);
    const unreadTab = screen.getByText('Chua doc');
    fireEvent.press(unreadTab);
    // After filtering to unread, only unread notifications should show
    // Unread items: id 1, 2, 5
    expect(
      screen.getByText('Phat hien SMS lua dao tu so 0912xxx'),
    ).toBeTruthy();
    expect(
      screen.getByText('Lien ket nguy hiem trong tin nhan Zalo'),
    ).toBeTruthy();
  });

  it('renders time ago for notifications', () => {
    render(<NotificationsScreen />);
    expect(screen.getByText('5 phut truoc')).toBeTruthy();
    expect(screen.getByText('15 phut truoc')).toBeTruthy();
  });
});
