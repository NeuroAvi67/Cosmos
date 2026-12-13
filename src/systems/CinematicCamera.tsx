import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type gsap from 'gsap';
import { createCameraGlideTimeline } from '../animations/cinematicTimelines';

interface CinematicCameraProps {
  sceneKey: string;
  desiredPosition: [number, number, number];
  desiredTarget: [number, number, number];
  transitionNonce: number;
  reducedMotion: boolean;
  isSoftwareGl: boolean;
  enableRotate?: boolean;
  enableZoom?: boolean;
  minDistance?: number;
  maxDistance?: number;
}

export function CinematicCamera({
  sceneKey,
  desiredPosition,
  desiredTarget,
  transitionNonce,
  reducedMotion,
  isSoftwareGl,
  enableRotate = true,
  enableZoom = true,
  minDistance = 2.5,
  maxDistance = 140,
}: CinematicCameraProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const prevSceneKeyRef = useRef<string>(sceneKey);
  const { camera } = useThree();

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    timelineRef.current?.kill();

    const sceneChanged = prevSceneKeyRef.current !== sceneKey;
    prevSceneKeyRef.current = sceneKey;

    if (sceneChanged) {
      // On destination warp, start cleanly oriented toward the new cosmic target
      controls.target.set(desiredTarget[0], desiredTarget[1], desiredTarget[2]);
      camera.position.set(
        desiredPosition[0] * 1.18,
        desiredPosition[1] * 1.18,
        desiredPosition[2] * 1.18
      );
      controls.update();
    }

    timelineRef.current = createCameraGlideTimeline({
      camera,
      controlsTarget: controls.target,
      toPosition: desiredPosition,
      toTarget: desiredTarget,
      duration: sceneChanged ? 0.85 : 1.15,
      reducedMotion,
      onUpdate: () => {
        controls.update();
      },
    });

    return () => {
      timelineRef.current?.kill();
    };
  }, [sceneKey, desiredPosition, desiredTarget, transitionNonce, camera, reducedMotion]);

  useFrame(() => {
    controlsRef.current?.update();
  });

  // Immediately yield scripted glide if visitor grabs controls manually
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cancelGlide = () => {
      timelineRef.current?.kill();
      timelineRef.current = null;
    };
    controls.addEventListener('start', cancelGlide);
    return () => {
      controls.removeEventListener('start', cancelGlide);
    };
  }, []);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping={!isSoftwareGl && !reducedMotion}
      dampingFactor={0.055}
      enableRotate={enableRotate}
      enableZoom={enableZoom}
      enablePan
      minDistance={minDistance}
      maxDistance={maxDistance}
      rotateSpeed={0.65}
      zoomSpeed={0.85}
    />
  );
}
