import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SoundCue, playSynthesizedSound } from '../utils/sound';

const SOUND_STORAGE_KEY = 'skillswap_sound_v1';

function detectInitialSoundEnabled(): boolean {
  try {
    if (typeof window !== 'undefined') {
      return window.localStorage?.getItem(SOUND_STORAGE_KEY) === 'on';
    }
  } catch {
    // Fallback to muted
  }
  return false; // Default muted until explicitly enabled
}

interface SoundContextValue {
  soundEnabled: boolean;
  toggleSound: () => void;
  playSound: (cue: SoundCue) => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [soundEnabled, setSoundEnabled] = useState<boolean>(detectInitialSoundEnabled);

  useEffect(() => {
    try {
      window.localStorage?.setItem(
        SOUND_STORAGE_KEY,
        soundEnabled ? 'on' : 'off'
      );
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [soundEnabled]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        // Valid user click gesture -> initialize AudioContext and confirm unmute
        playSynthesizedSound('dockTick');
      }
      return next;
    });
  }, []);

  const playSound = useCallback(
    (cue: SoundCue) => {
      if (!soundEnabled) return;
      playSynthesizedSound(cue);
    },
    [soundEnabled]
  );

  return (
    <SoundContext.Provider value={{ soundEnabled, toggleSound, playSound }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound(): SoundContextValue {
  const ctx = useContext(SoundContext);
  if (!ctx) {
    throw new Error('useSound must be used within SoundProvider');
  }
  return ctx;
}
