import React from 'react';
import { View, Text, Pressable, Keyboard, Platform, InputAccessoryView } from 'react-native';

interface KeyboardDoneBarProps {
  nativeID: string;
}

export function KeyboardDoneBar({ nativeID }: KeyboardDoneBarProps) {
  if (Platform.OS !== 'ios') return null;

  return (
    <InputAccessoryView nativeID={nativeID}>
      <View className="flex-row items-center justify-end border-t border-outline-variant bg-surface-container px-4 py-2">
        <Pressable
          onPress={() => Keyboard.dismiss()}
          className="min-h-[36px] items-center justify-center rounded-lg px-5"
        >
          <Text className="font-lexend-semibold text-label-lg text-primary">Xong</Text>
        </Pressable>
      </View>
    </InputAccessoryView>
  );
}
