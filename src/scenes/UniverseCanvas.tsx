import { useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { CelestialBodyData, DestinationId, QualityPreset } from '../data/solarSystemData';
import type { CosmicRegionData } from '../data/destinationsData';
import { getQualityBudget } from '../utils/astronomyMath';
import { detectWebGLCapabilities } from '../utils/webglDetect';
import { SoftwareGlLoop } from '../systems/SoftwareGlLoop';
import { PostProcessing } from '../systems/PostProcessing';
import { CinematicCamera } from '../systems/CinematicCamera';
import { ParticleBurst } from '../systems/ParticleBurst';
import { HomeScene } from './HomeScene';
import { SolarSystemScene } from './SolarSystemScene';
import { NebulaeScene } from './NebulaeScene';
import { BlackHoleScene } from './BlackHoleScene';
import { GalaxiesScene } from './GalaxiesScene';
import { DeepSpaceScene } from './DeepSpaceScene';

function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();
    return () => {
      envTarget.dispose();
      scene.environment = null;
    };
  }, [gl, scene]);
  return null;
}

interface UniverseCanvasProps {
  destination: DestinationId;
  activeRegion: CosmicRegionData | null;
  quality: QualityPreset;
  isMobile: boolean;
  speedMultiplier: number;
  paused: boolean;
  reducedMotion: boolean;
  selectedBodyId: string | null;
  onSelectBody: (body: CelestialBodyData, worldPos: [number, number, number]) => void;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  cameraTransitionNonce: number;
  burstNonce: number;
  simTimeRef: React.MutableRefObject<number>;
  bodyPositionsRef: React.MutableRefObject<Record<string, [number, number, number]>>;
  onWebGLError: (message: string) => void;
}

export function UniverseCanvas({
  destination,
  activeRegion,
  quality,
  isMobile,
  speedMultiplier,
  paused,
  reducedMotion,
  selectedBodyId,
  onSelectBody,
  cameraPosition,
  cameraTarget,
  cameraTransitionNonce,
  burstNonce,
  simTimeRef,
  bodyPositionsRef,
  onWebGLError,
}: UniverseCanvasProps) {
  const caps = detectWebGLCapabilities();
  const [contextLost, setContextLost] = useState(false);

  const budget = getQualityBudget(quality, isMobile, caps.isSoftwareGl);

  if (!caps.supported || contextLost) {
    return (
      <div
        role="alert"
        className="fixed inset-0 flex items-center justify-center bg-[#04060D] p-6 text-center"
      >
        <div className="cosmos-panel max-w-md rounded-xl p-6">
          <h2 className="font-display text-xl font-semibold text-slate-100">
            WebGL Graphics Unavailable
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            COSMOS requires hardware or software WebGL acceleration to render real-time 3D shaders.
            Please enable WebGL in your browser settings or reload the page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div data-testid="cosmos-canvas-wrapper" className="fixed inset-0 h-full w-full bg-[#04060D]">
      <Canvas
        dpr={caps.isSoftwareGl ? 1 : [1, budget.dprMax]}
        frameloop={caps.isSoftwareGl ? 'never' : 'always'}
        camera={{ position: cameraPosition, fov: 50, near: 0.1, far: 600 }}
        gl={{
          antialias: !caps.isSoftwareGl,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: caps.isSoftwareGl,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        onCreated={({ gl, scene }) => {
          scene.background = new THREE.Color('#04060d');
          scene.fog = new THREE.FogExp2('#04060d', 0.0022);

          const canvas = gl.domElement;
          canvas.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
            setContextLost(true);
            onWebGLError('WebGL rendering context was lost.');
          });
          canvas.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
      >
        <StudioEnvironment />
        <ambientLight intensity={0.32} color="#94a3b8" />
        <hemisphereLight args={['#38bdf8', '#090d1a', 0.55]} />
        <directionalLight position={[18, 28, 16]} intensity={0.65} color="#e2e8f0" />

        <SoftwareGlLoop isSoftwareGl={caps.isSoftwareGl} />

        {destination === 'home' && (
          <HomeScene
            budget={budget}
            speedMultiplier={speedMultiplier}
            reducedMotion={reducedMotion}
          />
        )}

        {destination === 'solar-system' && (
          <SolarSystemScene
            budget={budget}
            speedMultiplier={speedMultiplier}
            paused={paused}
            reducedMotion={reducedMotion}
            selectedBodyId={selectedBodyId}
            onSelectBody={onSelectBody}
            simTimeRef={simTimeRef}
            bodyPositionsRef={bodyPositionsRef}
          />
        )}

        {destination === 'nebulae' && activeRegion && (
          <NebulaeScene
            preset={activeRegion}
            budget={budget}
            speedMultiplier={speedMultiplier}
            paused={paused}
            reducedMotion={reducedMotion}
          />
        )}

        {destination === 'black-holes' && activeRegion && (
          <BlackHoleScene
            preset={activeRegion}
            budget={budget}
            speedMultiplier={speedMultiplier}
            paused={paused}
            reducedMotion={reducedMotion}
          />
        )}

        {destination === 'galaxies' && activeRegion && (
          <GalaxiesScene
            preset={activeRegion}
            budget={budget}
            speedMultiplier={speedMultiplier}
            paused={paused}
            reducedMotion={reducedMotion}
          />
        )}

        {destination === 'deep-space' && activeRegion && (
          <DeepSpaceScene
            preset={activeRegion}
            budget={budget}
            speedMultiplier={speedMultiplier}
            paused={paused}
            reducedMotion={reducedMotion}
          />
        )}

        {destination === 'about' && (
          <HomeScene
            budget={budget}
            speedMultiplier={speedMultiplier * 0.45}
            reducedMotion={reducedMotion}
          />
        )}

        <ParticleBurst
          triggerKey={burstNonce}
          count={caps.isSoftwareGl ? 70 : 140}
          reducedMotion={reducedMotion}
        />

        {destination !== 'home' && (
          <CinematicCamera
            sceneKey={destination}
            desiredPosition={cameraPosition}
            desiredTarget={cameraTarget}
            transitionNonce={cameraTransitionNonce}
            reducedMotion={reducedMotion}
            isSoftwareGl={caps.isSoftwareGl}
          />
        )}

        {budget.enableBloom && !caps.isSoftwareGl && <PostProcessing enabled />}
      </Canvas>
    </div>
  );
}
