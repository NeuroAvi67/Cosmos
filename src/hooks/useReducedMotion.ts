import { useEffect, useState } from 'react';

export function useReducedMotion() {
  const [systemPrefersReduced, setSystemPrefersReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [manualOverride, setManualOverride] = useState<boolean | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersReduced(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  const reducedMotion = manualOverride !== null ? manualOverride : systemPrefersReduced;

  const toggleReducedMotion = () => {
    setManualOverride((prev) => !(prev !== null ? prev : systemPrefersReduced));
  };

  return { reducedMotion, toggleReducedMotion };
}
