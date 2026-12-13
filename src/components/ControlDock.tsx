import {
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ALL_SOLAR_BODIES,
  type CelestialBodyData,
  type DestinationId,
  type QualityPreset,
} from '../data/solarSystemData';
import type { CosmicRegionData } from '../data/destinationsData';

interface ControlDockProps {
  destination: DestinationId;
  paused: boolean;
  onTogglePause: () => void;
  speedMultiplier: number;
  onChangeSpeed: (speed: number) => void;
  onResetCamera: () => void;
  quality: QualityPreset;
  onChangeQuality: (q: QualityPreset) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  selectedBodyId: string | null;
  onSelectSolarBody: (body: CelestialBodyData) => void;
  regionPresets: CosmicRegionData[];
  activeRegionId: string | null;
  onSelectRegion: (region: CosmicRegionData) => void;
}

const SPEED_STEPS = [0.25, 0.5, 1, 2, 4];
const QUALITY_OPTIONS: { id: QualityPreset; label: string }[] = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Med' },
  { id: 'high', label: 'High' },
];

export function ControlDock({
  destination,
  paused,
  onTogglePause,
  speedMultiplier,
  onChangeSpeed,
  onResetCamera,
  quality,
  onChangeQuality,
  soundEnabled,
  onToggleSound,
  reducedMotion,
  onToggleReducedMotion,
  isFullscreen,
  onToggleFullscreen,
  collapsed,
  onToggleCollapsed,
  selectedBodyId,
  onSelectSolarBody,
  regionPresets,
  activeRegionId,
  onSelectRegion,
}: ControlDockProps) {
  if (destination === 'home' || destination === 'about') {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex flex-col items-center px-3 sm:bottom-5">
      {/* Collapse / Expand Handle */}
      <button
        type="button"
        onClick={onToggleCollapsed}
        aria-expanded={!collapsed}
        className="cosmos-panel pointer-events-auto mb-1.5 inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-t-lg border-b-0 px-3 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400 whitespace-nowrap"
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5 text-sky-400" />
            <span>Show Controls</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5 text-sky-400" />
            <span>Hide Controls</span>
          </>
        )}
      </button>

      {/* Main Dock Container */}
      {!collapsed && (
        <div className="cosmos-panel pointer-events-auto flex w-full max-w-[960px] flex-col gap-2.5 rounded-xl p-2.5 sm:p-3">
          {/* Sub-navigation strip: Planets or Region Presets */}
          {destination === 'solar-system' && (
            <div
              aria-label="Solar System Bodies"
              className="cosmos-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
            >
              {ALL_SOLAR_BODIES.map((body) => {
                const active = selectedBodyId === body.id;
                return (
                  <button
                    key={body.id}
                    type="button"
                    onClick={() => onSelectSolarBody(body)}
                    className={`min-h-[34px] cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                        : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    {body.name}
                  </button>
                );
              })}
            </div>
          )}

          {destination !== 'solar-system' && regionPresets.length > 0 && (
            <div
              aria-label="Destination Presets"
              className="cosmos-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
            >
              {regionPresets.map((region) => {
                const active = activeRegionId === region.id;
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => onSelectRegion(region)}
                    className={`min-h-[34px] cursor-pointer rounded-md border px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                        : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    {region.name}
                  </button>
                );
              })}
            </div>
          )}

          {/* Playback, Camera, Quality, and Accessibility Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2">
            {/* Left Group: Play/Pause, Speed, Reset Camera */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onTogglePause}
                aria-label={paused ? 'Resume simulation' : 'Pause simulation'}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:border-sky-400/60 hover:text-white whitespace-nowrap shrink-0"
              >
                {paused ? (
                  <>
                    <Play className="h-3.5 w-3.5 text-sky-400" />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5 text-sky-400" />
                    <span>Pause</span>
                  </>
                )}
              </button>

              <div
                role="group"
                aria-label="Animation speed"
                className="flex items-center rounded-md border border-slate-800 bg-slate-950/70 p-0.5"
              >
                {SPEED_STEPS.map((step) => {
                  const active = Math.abs(speedMultiplier - step) < 0.01;
                  return (
                    <button
                      key={step}
                      type="button"
                      onClick={() => onChangeSpeed(step)}
                      className={`font-mono-tabular min-h-[30px] cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-sky-500/25 text-sky-200'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {step}x
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onResetCamera}
                aria-label="Reset camera view"
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/60 hover:text-white whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
                <span className="hidden sm:inline">Reset Camera</span>
              </button>
            </div>

            {/* Right Group: Quality, Reduced Motion, Audio, Fullscreen */}
            <div className="flex flex-wrap items-center gap-1.5">
              <div
                role="group"
                aria-label="Graphics quality preset"
                className="flex items-center rounded-md border border-slate-800 bg-slate-950/70 p-0.5"
              >
                {QUALITY_OPTIONS.map((opt) => {
                  const active = quality === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeQuality(opt.id)}
                      className={`min-h-[30px] cursor-pointer rounded px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-violet-500/30 text-violet-200'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onToggleReducedMotion}
                aria-pressed={reducedMotion}
                aria-label={reducedMotion ? 'Disable reduced motion' : 'Enable reduced motion'}
                title="Toggle Reduced Motion"
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  reducedMotion
                    ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden md:inline">
                  {reducedMotion ? 'Motion Reduced' : 'Motion On'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? 'Mute audio' : 'Enable audio'}
                className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/60 hover:text-white"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-sky-400" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-slate-400" />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/60 hover:text-white"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5 text-sky-400" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5 text-slate-300" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
