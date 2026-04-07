import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Avatar } from '../Avatar';

describe('Avatar', () => {
  it('renders with uri source', () => {
    const { toJSON } = render(
      <Avatar uri="https://example.com/avatar.jpg" name="Nguyen Van A" />
    );
    // expo-image is mocked as a plain "Image" component string
    // Just verify it renders without crashing
    expect(toJSON()).toBeTruthy();
  });

  it('shows initials fallback when no uri', () => {
    render(<Avatar name="Nguyen Van A" />);
    expect(screen.getByText('NA')).toBeTruthy();
  });

  it('shows single initial for single-word name', () => {
    render(<Avatar name="Hiep" />);
    expect(screen.getByText('H')).toBeTruthy();
  });

  it('shows "?" when no name and no uri', () => {
    render(<Avatar />);
    expect(screen.getByText('?')).toBeTruthy();
  });

  it('renders with sm size', () => {
    render(<Avatar name="A" size="sm" />);
    expect(screen.getByText('A')).toBeTruthy();
  });

  it('renders with md size (default)', () => {
    render(<Avatar name="B" size="md" />);
    expect(screen.getByText('B')).toBeTruthy();
  });

  it('renders with lg size', () => {
    render(<Avatar name="C" size="lg" />);
    expect(screen.getByText('C')).toBeTruthy();
  });
});
