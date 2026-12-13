import { useCallback, useEffect, useState } from 'react';
import { ambientAudio } from '../utils/audioEngine';

export function useAmbientAudio() {
  const [soundEnabled, setSoundEnabled] = useState(false);

  const toggleSound = useCallback(() => {
    const next = ambientAudio.toggle();
    setSoundEnabled(next);
    if (next) {
      ambientAudio.playChime(523.25);
    }
  }, []);

  const playSelectionChime = useCallback((freq = 440) => {
    ambientAudio.playChime(freq);
  }, []);

  useEffect(() => {
    return () => {
      ambientAudio.dispose();
    };
  }, []);

  return { soundEnabled, toggleSound, playSelectionChime };
}
