import React from 'react';
import { Text, type TextProps } from 'react-native';

interface TypographyProps extends TextProps {
  children: React.ReactNode;
}

export function DisplayText({ className = '', ...props }: TypographyProps) {
  return (
    <Text
      className={`font-lexend-bold text-display-sm text-on-surface ${className}`}
      {...props}
    />
  );
}

export function HeadlineText({ className = '', ...props }: TypographyProps) {
  return (
    <Text
      className={`font-lexend-semibold text-headline-sm text-on-surface ${className}`}
      {...props}
    />
  );
}

export function TitleText({ className = '', ...props }: TypographyProps) {
  return (
    <Text
      className={`font-lexend-medium text-title-md text-on-surface ${className}`}
      {...props}
    />
  );
}

export function BodyText({ className = '', ...props }: TypographyProps) {
  return (
    <Text
      className={`font-lexend-regular text-body-md text-on-surface ${className}`}
      {...props}
    />
  );
}

export function LabelText({ className = '', ...props }: TypographyProps) {
  return (
    <Text
      className={`font-lexend-medium text-label-lg text-on-surface-variant ${className}`}
      {...props}
    />
  );
}
