import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CosmicRegionData } from '../data/destinationsData';
import { Nebula } from '../systems/Nebula';
import { StarField } from '../systems/StarField';
import { seededRandom, type QualityBudget } from '../utils/astronomyMath';

interface NebulaeSceneProps {
  preset: CosmicRegionData;
  budget: QualityBudget;
  speedMultiplier: number;
  paused: boolean;
  reducedMotion: boolean;
}

export function NebulaeScene({
  preset,
  budget,
  speedMultiplier,
  paused,
  reducedMotion,
}: NebulaeSceneProps) {
  const dustRef = useRef<THREE.Points>(null);

  const dustCount = Math.round(budget.starCount * 0.35);

  const { dustGeo, dustMat } = useMemo(() => {
    const rand = seededRandom(preset.id.length * 91);
    const pos = new Float32Array(dustCount * 3);
    const col = new Float32Array(dustCount * 3);
    const c1 = new THREE.Color(preset.palette[0]);
    const c2 = new THREE.Color(preset.palette[1]);
    const c3 = new THREE.Color(preset.palette[2]);
    const work = new THREE.Color();

    for (let i = 0; i < dustCount; i++) {
      const r = Math.pow(rand(), 0.9) * 11.5;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      pos[i * 3 + 2] = r * Math.cos(phi);

      const t = rand();
      if (t < 0.4) work.copy(c1);
      else if (t < 0.78) work.copy(c2);
      else work.copy(c3);

      col[i * 3] = work.r;
      col[i * 3 + 1] = work.g;
      col[i * 3 + 2] = work.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));

    const mat = new THREE.ShaderMaterial({
      vertexShader: `
        attribute vec3 aColor;
        varying vec3 vColor;
        void main() {
          vColor = aColor;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(32.0 / max(-mvPos.z, 1.0), 1.4, 6.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float a = pow(max(1.0 - d * 2.0, 0.0), 2.0) * 0.8;
          gl_FragColor = vec4(vColor, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { dustGeo: geo, dustMat: mat };
  }, [dustCount, preset.id, preset.palette]);

  useEffect(() => {
    return () => {
      dustGeo.dispose();
      dustMat.dispose();
    };
  }, [dustGeo, dustMat]);

  useFrame((_, delta) => {
    if (paused || reducedMotion) return;
    if (dustRef.current) {
      dustRef.current.rotation.y += Math.min(delta, 0.1) * 0.04 * speedMultiplier;
    }
  });

  return (
    <group>
      <StarField
        count={budget.starCount}
        radius={165}
        speedMultiplier={paused ? 0 : speedMultiplier * 0.35}
        reducedMotion={reducedMotion}
        seed={612}
      />

      <Nebula
        colors={preset.palette}
        layers={budget.nebulaLayers + 1}
        scale={20}
        opacity={0.72}
        density={1.35}
        speedMultiplier={paused ? 0 : speedMultiplier}
        reducedMotion={reducedMotion}
        seed={preset.id === 'orion-emission' ? 17 : preset.id === 'pillars-molecular' ? 47 : 83}
      />

      {/* Embedded newborn star cluster core */}
      <points ref={dustRef} geometry={dustGeo} material={dustMat} />
      <pointLight position={[0, 0, 0]} intensity={1.8} color={preset.palette[0]} distance={30} />
    </group>
  );
}
