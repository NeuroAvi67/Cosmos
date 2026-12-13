import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StarField } from '../systems/StarField';
import { Nebula } from '../systems/Nebula';
import type { QualityBudget } from '../utils/astronomyMath';

interface HomeSceneProps {
  budget: QualityBudget;
  speedMultiplier: number;
  reducedMotion: boolean;
}

export function HomeScene({ budget, speedMultiplier, reducedMotion }: HomeSceneProps) {
  const driftGroupRef = useRef<THREE.Group>(null);
  const elapsedRef = useRef(0);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.1) * speedMultiplier;
    elapsedRef.current += dt;

    // Gentle camera drift through stars toward the procedural nebula
    const t = elapsedRef.current;
    state.camera.position.x = Math.sin(t * 0.11) * 2.2;
    state.camera.position.y = Math.cos(t * 0.08) * 1.1 + 0.8;
    state.camera.position.z = 22 - Math.min(t * 0.55, 7.5) + Math.sin(t * 0.07) * 0.8;
    state.camera.lookAt(0, 0, -4);

    if (driftGroupRef.current) {
      driftGroupRef.current.rotation.z = Math.sin(t * 0.05) * 0.06;
    }
  });

  return (
    <group ref={driftGroupRef}>
      <StarField
        count={budget.starCount}
        radius={160}
        speedMultiplier={speedMultiplier}
        reducedMotion={reducedMotion}
        seed={2026}
      />
      <Nebula
        colors={['#38bdf8', '#8b5cf6', '#eab308']}
        layers={budget.nebulaLayers}
        scale={28}
        opacity={0.92}
        density={1.15}
        speedMultiplier={speedMultiplier}
        reducedMotion={reducedMotion}
        position={[0, 0, -4]}
        seed={42}
      />
    </group>
  );
}
