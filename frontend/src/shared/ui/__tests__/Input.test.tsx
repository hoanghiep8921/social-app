import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { Input } from '../Input';

describe('Input', () => {
  it('renders label text', () => {
    render(<Input label="So dien thoai" />);
    expect(screen.getByText('So dien thoai')).toBeTruthy();
  });

  it('renders placeholder', () => {
    render(<Input placeholder="Nhap so dien thoai" />);
    expect(screen.getByPlaceholderText('Nhap so dien thoai')).toBeTruthy();
  });

  it('calls onChangeText when typing', () => {
    const onChangeText = jest.fn();
    render(<Input placeholder="Nhap" onChangeText={onChangeText} />);
    fireEvent.changeText(screen.getByPlaceholderText('Nhap'), '0901234567');
    expect(onChangeText).toHaveBeenCalledWith('0901234567');
  });

  it('shows error message when error prop provided', () => {
    render(<Input label="Email" error="Khong hop le" />);
    expect(screen.getByText('Khong hop le')).toBeTruthy();
  });

  it('does not show error text when no error prop', () => {
    render(<Input label="Email" />);
    expect(screen.queryByText('Khong hop le')).toBeNull();
  });

  it('renders without label', () => {
    render(<Input placeholder="No label" />);
    expect(screen.getByPlaceholderText('No label')).toBeTruthy();
  });
});
