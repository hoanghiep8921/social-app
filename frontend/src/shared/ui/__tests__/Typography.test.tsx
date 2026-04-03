import React from 'react';
import { render, screen } from '@testing-library/react-native';
import {
  DisplayText,
  HeadlineText,
  TitleText,
  BodyText,
  LabelText,
} from '../Typography';

describe('Typography', () => {
  it('DisplayText renders children text', () => {
    render(<DisplayText>Xin chao</DisplayText>);
    expect(screen.getByText('Xin chao')).toBeTruthy();
  });

  it('HeadlineText renders children text', () => {
    render(<HeadlineText>Tieu de lon</HeadlineText>);
    expect(screen.getByText('Tieu de lon')).toBeTruthy();
  });

  it('TitleText renders children text', () => {
    render(<TitleText>Tieu de</TitleText>);
    expect(screen.getByText('Tieu de')).toBeTruthy();
  });

  it('BodyText renders children text', () => {
    render(<BodyText>Noi dung chinh</BodyText>);
    expect(screen.getByText('Noi dung chinh')).toBeTruthy();
  });

  it('LabelText renders children text', () => {
    render(<LabelText>Nhan</LabelText>);
    expect(screen.getByText('Nhan')).toBeTruthy();
  });
});
