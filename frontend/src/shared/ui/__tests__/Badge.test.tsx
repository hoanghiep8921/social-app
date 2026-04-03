import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Badge } from '../Badge';

describe('Badge', () => {
  it('renders "An toan" for safe level', () => {
    render(<Badge level="safe" />);
    expect(screen.getByText('An toan')).toBeTruthy();
  });

  it('renders "Thap" for low level', () => {
    render(<Badge level="low" />);
    expect(screen.getByText('Thap')).toBeTruthy();
  });

  it('renders "Trung binh" for medium level', () => {
    render(<Badge level="medium" />);
    expect(screen.getByText('Trung binh')).toBeTruthy();
  });

  it('renders "Cao" for high level', () => {
    render(<Badge level="high" />);
    expect(screen.getByText('Cao')).toBeTruthy();
  });

  it('renders "Nguy hiem" for critical level', () => {
    render(<Badge level="critical" />);
    expect(screen.getByText('Nguy hiem')).toBeTruthy();
  });
});
