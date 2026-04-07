import React, { useEffect, useState } from 'react';
import { View, Keyboard, Platform, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface SafeScreenProps extends ViewProps {
  children: React.ReactNode;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  className?: string;
}

export function SafeScreen({
  children,
  edges = ['top'],
  className = '',
  style,
  ...props
}: SafeScreenProps) {
  const insets = useSafeAreaInsets();
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const show = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hide = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const s1 = Keyboard.addListener(show, () => setKeyboardOpen(true));
    const s2 = Keyboard.addListener(hide, () => setKeyboardOpen(false));
    return () => { s1.remove(); s2.remove(); };
  }, []);

  const paddingStyle = {
    paddingTop: edges.includes('top') ? insets.top : 0,
    // Keyboard open → no bottom padding (keyboard already fills the space)
    paddingBottom: edges.includes('bottom') && !keyboardOpen ? insets.bottom : 0,
    paddingLeft: edges.includes('left') ? insets.left : 0,
    paddingRight: edges.includes('right') ? insets.right : 0,
  };

  return (
    <View
      className={`flex-1 bg-surface ${className}`}
      style={[paddingStyle, style]}
      onStartShouldSetResponder={() => {
        Keyboard.dismiss();
        return false;
      }}
      {...props}
    >
      {children}
    </View>
  );
}
