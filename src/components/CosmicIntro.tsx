import { useEffect, useRef } from 'react';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { createIntroTitleTimeline } from '../animations/cinematicTimelines';

interface CosmicIntroProps {
  onEnter: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  reducedMotion: boolean;
}

const TITLE_CHARS = ['C', 'O', 'S', 'M', 'O', 'S'];

export function CosmicIntro({
  onEnter,
  soundEnabled,
  onToggleSound,
  reducedMotion,
}: CosmicIntroProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const tl = createIntroTitleTimeline(containerRef.current, reducedMotion);
    return () => {
      tl.kill();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={containerRef}
      aria-label="COSMOS Cinematic Introduction"
      className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center px-6 text-center"
    >
      {/* Radial contrast scrim so typography stays crisp over bright nebula highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, rgba(4, 6, 13, 0.56) 0%, rgba(4, 6, 13, 0.18) 55%, rgba(4, 6, 13, 0.65) 100%)',
        }}
      />

      <div className="relative z-10 flex max-w-3xl flex-col items-center">
        <p
          data-intro-meta
          className="mb-4 text-xs font-medium tracking-[0.22em] text-sky-300/90 uppercase"
        >
          Interactive 3D Astronomical Observatory
        </p>

        <h1 className="font-display flex items-center justify-center gap-3 text-5xl font-semibold tracking-[0.22em] text-slate-50 sm:gap-5 sm:text-7xl md:text-8xl">
          {TITLE_CHARS.map((char, index) => (
            <span key={index} data-intro-char className="inline-block">
              {char}
            </span>
          ))}
        </h1>

        <p
          data-intro-subtitle
          className="mt-5 max-w-xl text-base leading-relaxed text-slate-200/90 sm:text-xl"
          style={{ textWrap: 'balance' }}
        >
          Explore the Universe Beyond Imagination
        </p>

        <div
          data-intro-cta
          className="pointer-events-auto mt-9 flex flex-wrap items-center justify-center gap-4"
        >
          <button
            type="button"
            onClick={onEnter}
            className="group inline-flex min-h-[46px] cursor-pointer items-center gap-3 rounded-lg bg-sky-500 px-7 py-3 text-sm font-semibold tracking-wide text-slate-950 transition-colors hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 whitespace-nowrap shrink-0"
          >
            <span>Enter the Universe</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute ambient space audio' : 'Enable ambient space audio'}
            className="cosmos-panel inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 whitespace-nowrap shrink-0"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-sky-400" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" />
            )}
            <span>{soundEnabled ? 'Audio On' : 'Audio Muted'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
