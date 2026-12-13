import { ArrowRight } from 'lucide-react';
import type { DestinationId } from '../data/solarSystemData';

interface AboutViewProps {
  onNavigate: (dest: DestinationId) => void;
}

export function AboutView({ onNavigate }: AboutViewProps) {
  return (
    <main className="cosmos-scrollbar fixed inset-x-0 top-14 bottom-0 z-20 overflow-y-auto px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-4xl space-y-8">
        <section className="cosmos-panel-elevated rounded-xl p-6 sm:p-8">
          <p className="text-xs font-medium tracking-wider text-sky-300 uppercase">
            Observatory Methodology & Citations
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold text-slate-50 sm:text-4xl">
            About COSMOS
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            COSMOS is a browser-native, real-time 3D WebGL astronomical explorer. Every starfield,
            planetary surface, ring system, nebula filament, accretion disk, and galaxy morphology
            is synthesized procedurally using custom GLSL shaders, procedural CanvasTextures, and
            physics-inspired orbital kinematics—with zero static video backdrops or external API
            dependencies.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('solar-system')}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-sky-500 px-5 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400"
            >
              <span>Explore Solar System</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="cosmos-panel rounded-xl p-6">
            <h2 className="font-display text-lg font-semibold text-slate-100">
              Public Astronomical Sources
            </h2>
            <ul className="mt-3 space-y-3 text-sm leading-relaxed text-slate-300">
              <li>
                <strong className="text-slate-100">NASA / JPL Planetary Fact Sheet:</strong>{' '}
                Equatorial radii, orbital periods, axial tilts, rotation rates, gravity, and
                confirmed satellite counts for Mercury through Neptune and the Sun.
              </li>
              <li>
                <strong className="text-slate-100">Event Horizon Telescope (EHT):</strong>{' '}
                Supermassive black hole shadow metrics and relativistic Doppler asymmetry models
                for M87* and Sagittarius A*.
              </li>
              <li>
                <strong className="text-slate-100">ESA Gaia DR3 & Hubble / JWST:</strong>{' '}
                Parallax distances and structural data for Orion (M42), Eagle Pillars (M16),
                Helix Nebula, Omega Centauri, and TRAPPIST-1.
              </li>
              <li>
                <strong className="text-slate-100">Planck Collaboration:</strong> Cosmic energy
                density distribution (dark energy, dark matter, baryonic filaments).
              </li>
            </ul>
          </div>

          <div className="cosmos-panel rounded-xl p-6">
            <h2 className="font-display text-lg font-semibold text-slate-100">
              Scientific Scale vs. Artistic Rendering
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              True cosmic distances span orders of magnitude that cannot fit simultaneously on a
              viewport without planets shrinking below a single pixel. COSMOS therefore applies
              logarithmic orbital compression in the Solar System and TRAPPIST-1 views while
              displaying exact unscaled astronomical numbers in every inspector panel.
            </p>
            <div className="mt-5 border-t border-slate-800 pt-4">
              <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Keyboard Shortcuts
              </h3>
              <dl className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center justify-between text-slate-300">
                  <span>Search</span>
                  <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">
                    /
                  </kbd>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>Pause / Play</span>
                  <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">
                    Space
                  </kbd>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>Reset Camera</span>
                  <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">
                    R
                  </kbd>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>Hide / Show HUD</span>
                  <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">
                    H
                  </kbd>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>Toggle Audio</span>
                  <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">
                    M
                  </kbd>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>Fullscreen</span>
                  <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-slate-200">
                    F
                  </kbd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
