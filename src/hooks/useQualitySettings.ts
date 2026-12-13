import { useEffect, useState } from 'react';
import type { QualityPreset } from '../data/solarSystemData';

const STORAGE_KEY = 'cosmos_quality_preset';

export function useQualitySettings() {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });

  const [quality, setQuality] = useState<QualityPreset>(() => {
    if (typeof window === 'undefined') return 'high';
    const saved = window.localStorage.getItem(STORAGE_KEY) as QualityPreset | null;
    if (saved === 'low' || saved === 'medium' || saved === 'high') {
      return saved;
    }
    return window.innerWidth < 768 ? 'medium' : 'high';
  });

  useEffect(() => {
    const onResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const updateQuality = (next: QualityPreset) => {
    setQuality(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  };

  return { quality, setQuality: updateQuality, isMobile };
}
