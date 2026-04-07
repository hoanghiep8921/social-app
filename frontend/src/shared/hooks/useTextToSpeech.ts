import { useCallback, useState } from 'react';
import * as Speech from 'expo-speech';

export function useTextToSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = useCallback(async (text: string) => {
    // Stop any current speech
    await Speech.stop();

    setIsSpeaking(true);
    Speech.speak(text, {
      language: 'vi-VN',
      rate: 0.9,
      pitch: 1.0,
      onDone: () => setIsSpeaking(false),
      onStopped: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  }, []);

  const stop = useCallback(async () => {
    await Speech.stop();
    setIsSpeaking(false);
  }, []);

  const toggle = useCallback(async (text: string) => {
    if (isSpeaking) {
      await stop();
    } else {
      await speak(text);
    }
  }, [isSpeaking, speak, stop]);

  return { speak, stop, toggle, isSpeaking };
}
