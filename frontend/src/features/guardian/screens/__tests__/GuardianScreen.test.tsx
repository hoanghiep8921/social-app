import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { GuardianScreen } from '../GuardianScreen';

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
}));

describe('GuardianScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders headline "Che do Giam ho"', () => {
    render(<GuardianScreen />);
    expect(screen.getByText('Che do Giam ho')).toBeTruthy();
  });

  it('renders active status text "Dang bao ve" by default', () => {
    render(<GuardianScreen />);
    expect(screen.getByText('Dang bao ve')).toBeTruthy();
  });

  it('renders stat cards with correct labels', () => {
    render(<GuardianScreen />);
    expect(screen.getByText('Tin nhan da quet')).toBeTruthy();
    expect(screen.getByText('Lien ket da kiem tra')).toBeTruthy();
    expect(screen.getByText('De doa da chan')).toBeTruthy();
  });

  it('renders stat card values', () => {
    render(<GuardianScreen />);
    expect(screen.getByText('247')).toBeTruthy();
    expect(screen.getByText('89')).toBeTruthy();
    expect(screen.getByText('3')).toBeTruthy();
  });

  it('renders protected person card', () => {
    render(<GuardianScreen />);
    expect(screen.getByText('Nguoi duoc bao ve')).toBeTruthy();
    expect(screen.getByText('Nguyen Van An')).toBeTruthy();
  });

  it('renders recent activity section', () => {
    render(<GuardianScreen />);
    expect(screen.getByText('Hoat dong gan day')).toBeTruthy();
  });

  it('renders recent activity items', () => {
    render(<GuardianScreen />);
    expect(
      screen.getByText('SMS tu 0912xxx — An toan'),
    ).toBeTruthy();
    expect(
      screen.getByText('Lien ket bit.ly/xxx — Nguy hiem'),
    ).toBeTruthy();
  });

  it('renders toggle button with "Tat Giam sat" when active', () => {
    render(<GuardianScreen />);
    expect(screen.getByText('Tat Giam sat')).toBeTruthy();
  });

  it('toggles to inactive state when toggle button is pressed', () => {
    render(<GuardianScreen />);
    const toggleButton = screen.getByText('Tat Giam sat');
    fireEvent.press(toggleButton);
    expect(screen.getByText('Bat Giam sat')).toBeTruthy();
    expect(screen.getByText('Chua kich hoat')).toBeTruthy();
  });

  it('renders permission cards', () => {
    render(<GuardianScreen />);
    expect(screen.getByText('Quyen truy cap')).toBeTruthy();
    expect(screen.getByText('Quyen truy cap SMS')).toBeTruthy();
    expect(screen.getByText('Quyen truy cap thong bao')).toBeTruthy();
  });

  it('renders online status for elder', () => {
    render(<GuardianScreen />);
    expect(screen.getByText('Truc tuyen')).toBeTruthy();
  });
});
