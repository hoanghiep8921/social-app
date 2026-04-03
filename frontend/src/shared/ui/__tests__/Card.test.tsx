import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { Card } from '../Card';

describe('Card', () => {
  it('renders children', () => {
    render(
      <Card>
        <Text>Noi dung the</Text>
      </Card>
    );
    expect(screen.getByText('Noi dung the')).toBeTruthy();
  });

  it('renders with elevated variant (default)', () => {
    render(
      <Card>
        <Text>Elevated</Text>
      </Card>
    );
    expect(screen.getByText('Elevated')).toBeTruthy();
  });

  it('renders with filled variant', () => {
    render(
      <Card variant="filled">
        <Text>Filled</Text>
      </Card>
    );
    expect(screen.getByText('Filled')).toBeTruthy();
  });

  it('renders with outlined variant', () => {
    render(
      <Card variant="outlined">
        <Text>Outlined</Text>
      </Card>
    );
    expect(screen.getByText('Outlined')).toBeTruthy();
  });
});
