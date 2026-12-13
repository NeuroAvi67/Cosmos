import { Info, X } from 'lucide-react';
import type { CelestialBodyData, DestinationId } from '../data/solarSystemData';
import type { CosmicRegionData } from '../data/destinationsData';

interface InfoPanelProps {
  destination: DestinationId;
  selectedBody: CelestialBodyData | null;
  activeRegion: CosmicRegionData | null;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export function InfoPanel({
  destination,
  selectedBody,
  activeRegion,
  isOpen,
  onOpen,
  onClose,
}: InfoPanelProps) {
  if (destination === 'home' || destination === 'about') {
    return null;
  }

  if (!isOpen) {
    const label = selectedBody
      ? `${selectedBody.name} Details`
      : activeRegion
        ? 'Object Information'
        : 'System Overview';
    return (
      <button
        type="button"
        onClick={onOpen}
        className="cosmos-panel pointer-events-auto fixed top-[4.25rem] right-4 z-20 inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white whitespace-nowrap"
      >
        <Info className="h-3.5 w-3.5 text-sky-400" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <aside
      aria-label="Celestial Object Information"
      className="cosmos-panel-elevated cosmos-scrollbar pointer-events-auto fixed top-[4.25rem] right-3 left-3 z-20 max-h-[54vh] overflow-y-auto rounded-xl p-4 sm:left-auto sm:right-4 sm:w-[360px] sm:max-h-[calc(100vh-12rem)] sm:p-5"
    >
      {selectedBody ? (
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-sky-300">{selectedBody.classification}</p>
              <h2 className="font-display mt-0.5 text-xl font-semibold text-slate-50">
                {selectedBody.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${selectedBody.name} details`}
              className="inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-md border border-slate-800 bg-slate-900 text-slate-400 transition-colors hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-300">{selectedBody.summary}</p>

          <div className="mt-4 border-t border-slate-800 pt-3.5">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Astronomical Measurements
            </h3>
            <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs">
              <div>
                <dt className="text-slate-400">Mean Distance</dt>
                <dd className="font-mono-tabular mt-0.5 font-medium text-slate-100">
                  {selectedBody.scientificData.meanDistanceAU}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Equatorial Radius</dt>
                <dd className="font-mono-tabular mt-0.5 font-medium text-slate-100">
                  {selectedBody.scientificData.equatorialRadiusKm.toLocaleString()} km
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Orbital Period</dt>
                <dd className="font-mono-tabular mt-0.5 font-medium text-slate-100">
                  {selectedBody.scientificData.orbitalPeriodDays === 0
                    ? 'Barycenter'
                    : `${selectedBody.scientificData.orbitalPeriodDays.toLocaleString()} d`}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Rotation Period</dt>
                <dd className="font-mono-tabular mt-0.5 font-medium text-slate-100">
                  {selectedBody.scientificData.rotationPeriodHours} h
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Axial Tilt</dt>
                <dd className="font-mono-tabular mt-0.5 font-medium text-slate-100">
                  {selectedBody.scientificData.axialTiltDeg}°
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Surface Gravity</dt>
                <dd className="font-mono-tabular mt-0.5 font-medium text-slate-100">
                  {selectedBody.scientificData.surfaceGravityMs2} m/s²
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Mean Temp</dt>
                <dd className="font-mono-tabular mt-0.5 font-medium text-slate-100">
                  {selectedBody.scientificData.meanTemperatureC} °C
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Confirmed Moons</dt>
                <dd className="font-mono-tabular mt-0.5 font-medium text-slate-100">
                  {selectedBody.scientificData.confirmedMoons}
                </dd>
              </div>
            </dl>
            <p className="mt-2.5 text-[11px] text-slate-400">
              Source: {selectedBody.scientificData.source}
            </p>
          </div>

          <div className="mt-4 border-t border-slate-800 pt-3.5">
            <h3 className="text-xs font-semibold tracking-wider text-amber-300/90 uppercase">
              Artistic Visualization Scale
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {selectedBody.visualization.artisticNote}
            </p>
          </div>
        </div>
      ) : activeRegion ? (
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-sky-300">
                {activeRegion.classification}
              </p>
              <h2 className="font-display mt-0.5 text-xl font-semibold text-slate-50">
                {activeRegion.name}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">{activeRegion.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${activeRegion.name} details`}
              className="inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-md border border-slate-800 bg-slate-900 text-slate-400 transition-colors hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-300">{activeRegion.summary}</p>

          <div className="mt-4 border-t border-slate-800 pt-3.5">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Scientific Observations
            </h3>
            <dl className="mt-2.5 space-y-2 text-xs">
              {activeRegion.scientificFacts.map((fact) => (
                <div key={fact.label} className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-400">{fact.label}</dt>
                  <dd className="font-mono-tabular text-right font-medium text-slate-100">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-2.5 text-[11px] text-slate-400">
              Source: {activeRegion.sourceCitation}
            </p>
          </div>

          <div className="mt-4 border-t border-slate-800 pt-3.5">
            <h3 className="text-xs font-semibold tracking-wider text-amber-300/90 uppercase">
              Artistic Approximation
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {activeRegion.artisticLabel}
            </p>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-sky-300">Heliocentric Explorer</p>
              <h2 className="font-display mt-0.5 text-xl font-semibold text-slate-50">
                The Solar System
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Solar System overview"
              className="inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-md border border-slate-800 bg-slate-900 text-slate-400 transition-colors hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Select the Sun or any of the eight planets directly in 3D space or from the bottom dock
            to focus the camera and inspect NASA/JPL physical data.
          </p>

          <div className="mt-4 border-t border-slate-800 pt-3.5">
            <h3 className="text-xs font-semibold tracking-wider text-amber-300/90 uppercase">
              Scale & Orbit Disclosure
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Planetary radii and orbital distances are logarithmically compressed for visual
              clarity. At true astronomical scale, Neptune at 30.07 AU would sit more than 6,400
              solar radii away, rendering inner rocky planets sub-pixel.
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}
