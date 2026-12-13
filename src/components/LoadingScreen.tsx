import { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
  reducedMotion: boolean;
}

export function LoadingScreen({ onComplete, reducedMotion }: LoadingScreenProps) {
  const [progress, setProgress] = useState(reducedMotion ? 100 : 12);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      const t = window.setTimeout(onComplete, 120);
      return () => window.clearTimeout(t);
    }

    const steps = [42, 76, 100];
    const timers: number[] = [];

    steps.forEach((val, idx) => {
      timers.push(
        window.setTimeout(() => {
          setProgress(val);
          if (val === 100) {
            setFading(true);
            timers.push(window.setTimeout(onComplete, 180));
          }
        }, 85 * (idx + 1))
      );
    });

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [onComplete, reducedMotion]);

  return (
    <div
      role="status"
      aria-label="Loading COSMOS 3D universe"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#04060D] px-6 transition-opacity duration-300 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="w-full max-w-xs text-center">
        <p className="font-display text-2xl font-semibold tracking-[0.28em] text-slate-100">
          COSMOS
        </p>
        <p className="mt-2 text-xs text-slate-400">Initializing procedural shaders and starfields</p>
        <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-slate-800/80">
          <div
            className="h-full bg-sky-400 transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="font-mono-tabular mt-2 text-xs text-slate-400">{progress}%</p>
      </div>
    </div>
  );
}
