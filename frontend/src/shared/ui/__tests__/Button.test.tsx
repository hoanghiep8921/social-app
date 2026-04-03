import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { Text } from 'react-native';
import { Button } from '../Button';

describe('Button', () => {
  it('renders title text correctly', () => {
    render(<Button title="Xac nhan" onPress={jest.fn()} />);
    expect(screen.getByText('Xac nhan')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    render(<Button title="Bam" onPress={onPress} />);
    fireEvent.press(screen.getByText('Bam'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows ActivityIndicator when loading=true', () => {
    const { UNSAFE_getByType } = render(
      <Button title="Dang tai" onPress={jest.fn()} loading />
    );
    const { ActivityIndicator } = require('react-native');
    expect(UNSAFE_getByType(ActivityIndicator)).toBeTruthy();
  });

  it('does not render title text when loading', () => {
    render(<Button title="Dang tai" onPress={jest.fn()} loading />);
    expect(screen.queryByText('Dang tai')).toBeNull();
  });

  it('does not call onPress when disabled', () => {
    const onPress = jest.fn();
    render(<Button title="Tat" onPress={onPress} disabled />);
    fireEvent.press(screen.getByText('Tat'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('does not call onPress when loading', () => {
    const onPress = jest.fn();
    const { UNSAFE_getByType } = render(
      <Button title="Dang tai" onPress={onPress} loading />
    );
    const { ActivityIndicator } = require('react-native');
    fireEvent.press(UNSAFE_getByType(ActivityIndicator));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('renders with primary variant by default', () => {
    render(<Button title="Primary" onPress={jest.fn()} />);
    expect(screen.getByText('Primary')).toBeTruthy();
  });

  it('renders with secondary variant', () => {
    render(<Button title="Secondary" onPress={jest.fn()} variant="secondary" />);
    expect(screen.getByText('Secondary')).toBeTruthy();
  });

  it('renders with outline variant', () => {
    render(<Button title="Outline" onPress={jest.fn()} variant="outline" />);
    expect(screen.getByText('Outline')).toBeTruthy();
  });

  it('renders with danger variant', () => {
    render(<Button title="Danger" onPress={jest.fn()} variant="danger" />);
    expect(screen.getByText('Danger')).toBeTruthy();
  });

  it('renders icon when provided', () => {
    const icon = <Text testID="test-icon">IC</Text>;
    render(<Button title="Co icon" onPress={jest.fn()} icon={icon} />);
    expect(screen.getByTestId('test-icon')).toBeTruthy();
    expect(screen.getByText('Co icon')).toBeTruthy();
  });
});
