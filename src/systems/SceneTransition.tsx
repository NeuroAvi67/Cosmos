import { useEffect, useRef } from 'react';
import { createTransitionPulseTimeline } from '../animations/cinematicTimelines';

interface SceneTransitionProps {
  transitionKey: number;
  reducedMotion: boolean;
}

export function SceneTransition({ transitionKey, reducedMotion }: SceneTransitionProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (transitionKey === 0 || !overlayRef.current) return;
    const tl = createTransitionPulseTimeline(overlayRef.current, reducedMotion);
    return () => {
      tl.kill();
    };
  }, [transitionKey, reducedMotion]);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 opacity-0"
      style={{
        background:
          'radial-gradient(circle at center, rgba(56, 189, 248, 0.28) 0%, rgba(4, 6, 13, 0.92) 70%)',
      }}
    />
  );
}
