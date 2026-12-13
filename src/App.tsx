import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_SOLAR_BODIES,
  type CelestialBodyData,
  type DestinationId,
} from './data/solarSystemData';
import {
  BLACK_HOLE_PRESETS,
  DEEP_SPACE_PRESETS,
  GALAXY_PRESETS,
  NEBULA_PRESETS,
  type CosmicRegionData,
} from './data/destinationsData';
import type { SearchCatalogItem } from './data/catalog';
import { computeOrbitalPosition, computePlanetCameraView } from './utils/astronomyMath';
import { useQualitySettings } from './hooks/useQualitySettings';
import { useAmbientAudio } from './hooks/useAmbientAudio';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useFullscreen } from './hooks/useFullscreen';
import { LoadingScreen } from './components/LoadingScreen';
import { CosmicIntro } from './components/CosmicIntro';
import { Navbar } from './components/Navbar';
import { ControlDock } from './components/ControlDock';
import { InfoPanel } from './components/InfoPanel';
import { SearchModal } from './components/SearchModal';
import { AboutView } from './components/AboutView';
import { WebGLErrorBoundary } from './components/WebGLErrorBoundary';
import { SceneTransition } from './systems/SceneTransition';

const UniverseCanvas = lazy(() =>
  import('./scenes/UniverseCanvas').then((mod) => ({ default: mod.UniverseCanvas }))
);

const SOLAR_DEFAULT_CAM: { pos: [number, number, number]; target: [number, number, number] } = {
  pos: [0, 26, 62],
  target: [0, 0, 0],
};

function getPresetsForDestination(dest: DestinationId): CosmicRegionData[] {
  switch (dest) {
    case 'nebulae':
      return NEBULA_PRESETS;
    case 'black-holes':
      return BLACK_HOLE_PRESETS;
    case 'galaxies':
      return GALAXY_PRESETS;
    case 'deep-space':
      return DEEP_SPACE_PRESETS;
    default:
      return [];
  }
}

export default function App() {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [isLoading, setIsLoading] = useState(!autostart);
  const [destination, setDestination] = useState<DestinationId>(
    autostart ? 'solar-system' : 'home'
  );
  const [paused, setPaused] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [selectedBody, setSelectedBody] = useState<CelestialBodyData | null>(null);
  const [regionPresetByDest, setRegionPresetByDest] = useState<Record<string, CosmicRegionData>>({
    nebulae: NEBULA_PRESETS[0],
    'black-holes': BLACK_HOLE_PRESETS[0],
    galaxies: GALAXY_PRESETS[0],
    'deep-space': DEEP_SPACE_PRESETS[0],
  });
  const { quality, setQuality, isMobile } = useQualitySettings();
  const [infoOpen, setInfoOpen] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(isMobile);
  const [searchOpen, setSearchOpen] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const [cameraPosition, setCameraPosition] = useState<[number, number, number]>(
    autostart ? SOLAR_DEFAULT_CAM.pos : [0, 0.8, 22]
  );
  const [cameraTarget, setCameraTarget] = useState<[number, number, number]>(
    autostart ? SOLAR_DEFAULT_CAM.target : [0, 0, -4]
  );
  const [cameraTransitionNonce, setCameraTransitionNonce] = useState(0);
  const [transitionPulseNonce, setTransitionPulseNonce] = useState(0);
  const [burstNonce, setBurstNonce] = useState(0);

  const simTimeRef = useRef(0);
  const bodyPositionsRef = useRef<Record<string, [number, number, number]>>({});

  const { soundEnabled, toggleSound, playSelectionChime } = useAmbientAudio();
  const { reducedMotion, toggleReducedMotion } = useReducedMotion();
  const { isFullscreen, toggleFullscreen } = useFullscreen();

  const regionPresets = useMemo(() => getPresetsForDestination(destination), [destination]);
  const activeRegion = useMemo(() => {
    if (destination === 'nebulae' || destination === 'black-holes' || destination === 'galaxies' || destination === 'deep-space') {
      return regionPresetByDest[destination] ?? regionPresets[0] ?? null;
    }
    return null;
  }, [destination, regionPresetByDest, regionPresets]);

  const navigateToDestination = useCallback(
    (next: DestinationId, customPreset?: CosmicRegionData) => {
      setDestination(next);
      setTransitionPulseNonce((n) => n + 1);
      setBurstNonce((n) => n + 1);

      if (next === 'home') {
        setSelectedBody(null);
        setInfoOpen(false);
        setCameraPosition([0, 0.8, 22]);
        setCameraTarget([0, 0, -4]);
      } else if (next === 'solar-system') {
        setSelectedBody(null);
        setInfoOpen(false);
        setCameraPosition(SOLAR_DEFAULT_CAM.pos);
        setCameraTarget(SOLAR_DEFAULT_CAM.target);
        setCameraTransitionNonce((n) => n + 1);
      } else if (next === 'about') {
        setSelectedBody(null);
        setInfoOpen(false);
      } else {
        setSelectedBody(null);
        const targetPreset =
          customPreset ?? regionPresetByDest[next] ?? getPresetsForDestination(next)[0];
        if (targetPreset) {
          setRegionPresetByDest((prev) => ({ ...prev, [next]: targetPreset }));
          setCameraPosition(targetPreset.cameraPosition);
          setCameraTarget(targetPreset.cameraTarget);
          setCameraTransitionNonce((n) => n + 1);
          setInfoOpen(!isMobile);
        }
      }
      playSelectionChime(392);
    },
    [isMobile, playSelectionChime, regionPresetByDest]
  );

  const focusSolarBody = useCallback(
    (body: CelestialBodyData, explicitPos?: [number, number, number]) => {
      setSelectedBody(body);
      setInfoOpen(true);
      setBurstNonce((n) => n + 1);
      playSelectionChime(523.25);

      if (body.id === 'sun') {
        setCameraPosition([0, 5.5, 16.5]);
        setCameraTarget([0, 0, 0]);
      } else {
        const pos =
          explicitPos ??
          bodyPositionsRef.current[body.id] ??
          computeOrbitalPosition(
            body.visualization.orbitRadiusScene,
            body.visualization.initialAngleRad,
            body.visualization.orbitalSpeedRad,
            simTimeRef.current
          );
        const view = computePlanetCameraView(pos, body.visualization.radiusScene);
        setCameraPosition(view.position);
        setCameraTarget(view.target);
      }
      setCameraTransitionNonce((n) => n + 1);
    },
    [playSelectionChime]
  );

  const handleSelectRegion = useCallback(
    (region: CosmicRegionData) => {
      setRegionPresetByDest((prev) => ({ ...prev, [region.destination]: region }));
      setCameraPosition(region.cameraPosition);
      setCameraTarget(region.cameraTarget);
      setCameraTransitionNonce((n) => n + 1);
      setBurstNonce((n) => n + 1);
      playSelectionChime(440);
    },
    [playSelectionChime]
  );

  const handleResetCamera = useCallback(() => {
    if (destination === 'solar-system') {
      setSelectedBody(null);
      setCameraPosition(SOLAR_DEFAULT_CAM.pos);
      setCameraTarget(SOLAR_DEFAULT_CAM.target);
      setCameraTransitionNonce((n) => n + 1);
    } else if (activeRegion) {
      setCameraPosition(activeRegion.cameraPosition);
      setCameraTarget(activeRegion.cameraTarget);
      setCameraTransitionNonce((n) => n + 1);
    }
  }, [destination, activeRegion]);

  const handleSearchSelect = useCallback(
    (item: SearchCatalogItem) => {
      if (item.destination === 'solar-system' && item.bodyId) {
        const body = ALL_SOLAR_BODIES.find((b) => b.id === item.bodyId);
        if (destination !== 'solar-system') {
          setDestination('solar-system');
          setTransitionPulseNonce((n) => n + 1);
        }
        if (body) {
          window.setTimeout(() => focusSolarBody(body), 60);
        }
        return;
      }

      const presets = getPresetsForDestination(item.destination);
      const preset = presets.find((p) => p.id === item.presetId);
      navigateToDestination(item.destination, preset);
    },
    [destination, focusSolarBody, navigateToDestination]
  );

  // Global keyboard shortcuts for accessibility and quick exploration
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (e.key === 'Escape') {
        if (searchOpen) setSearchOpen(false);
        else if (infoOpen) setInfoOpen(false);
        return;
      }

      if (isInput) return;

      if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.code === 'Space' && destination !== 'home' && destination !== 'about') {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key.toLowerCase() === 'r' && destination !== 'home' && destination !== 'about') {
        handleResetCamera();
      } else if (e.key.toLowerCase() === 'h' && destination !== 'home' && destination !== 'about') {
        setDockCollapsed((c) => !c);
      } else if (e.key.toLowerCase() === 'm') {
        toggleSound();
      } else if (e.key.toLowerCase() === 'f') {
        void toggleFullscreen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [destination, handleResetCamera, infoOpen, searchOpen, toggleFullscreen, toggleSound]);

  return (
    <div
      data-scene={destination}
      data-selected-body={selectedBody?.id ?? ''}
      className="relative h-full w-full overflow-hidden bg-[#04060D] text-slate-100"
    >
      {isLoading && (
        <LoadingScreen onComplete={() => setIsLoading(false)} reducedMotion={reducedMotion} />
      )}

      <WebGLErrorBoundary>
        <Suspense
          fallback={
            <div className="fixed inset-0 flex items-center justify-center bg-[#04060D] text-xs text-slate-400">
              Loading 3D engine...
            </div>
          }
        >
          <UniverseCanvas
            destination={destination}
            activeRegion={activeRegion}
            quality={quality}
            isMobile={isMobile}
            speedMultiplier={speedMultiplier}
            paused={paused}
            reducedMotion={reducedMotion}
            selectedBodyId={selectedBody?.id ?? null}
            onSelectBody={focusSolarBody}
            cameraPosition={cameraPosition}
            cameraTarget={cameraTarget}
            cameraTransitionNonce={cameraTransitionNonce}
            burstNonce={burstNonce}
            simTimeRef={simTimeRef}
            bodyPositionsRef={bodyPositionsRef}
            onWebGLError={setWebglError}
          />
        </Suspense>
      </WebGLErrorBoundary>

      <SceneTransition transitionKey={transitionPulseNonce} reducedMotion={reducedMotion} />

      <Navbar
        activeDestination={destination}
        onSelectDestination={(dest) => navigateToDestination(dest)}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {destination === 'home' && !isLoading && (
        <CosmicIntro
          onEnter={() => navigateToDestination('solar-system')}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          reducedMotion={reducedMotion}
        />
      )}

      {destination === 'about' && <AboutView onNavigate={(dest) => navigateToDestination(dest)} />}

      <InfoPanel
        destination={destination}
        selectedBody={selectedBody}
        activeRegion={activeRegion}
        isOpen={infoOpen}
        onOpen={() => setInfoOpen(true)}
        onClose={() => setInfoOpen(false)}
      />

      <ControlDock
        destination={destination}
        paused={paused}
        onTogglePause={() => setPaused((p) => !p)}
        speedMultiplier={speedMultiplier}
        onChangeSpeed={setSpeedMultiplier}
        onResetCamera={handleResetCamera}
        quality={quality}
        onChangeQuality={setQuality}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        reducedMotion={reducedMotion}
        onToggleReducedMotion={toggleReducedMotion}
        isFullscreen={isFullscreen}
        onToggleFullscreen={() => void toggleFullscreen()}
        collapsed={dockCollapsed}
        onToggleCollapsed={() => setDockCollapsed((c) => !c)}
        selectedBodyId={selectedBody?.id ?? null}
        onSelectSolarBody={(body) => focusSolarBody(body)}
        regionPresets={regionPresets}
        activeRegionId={activeRegion?.id ?? null}
        onSelectRegion={handleSelectRegion}
      />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectResult={handleSearchSelect}
      />

      {webglError && (
        <div
          role="status"
          className="cosmos-panel fixed bottom-20 left-4 z-40 rounded-lg px-3 py-2 text-xs text-amber-300"
        >
          {webglError}
        </div>
      )}
    </div>
  );
}
