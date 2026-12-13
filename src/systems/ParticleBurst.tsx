import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { seededRandom } from '../utils/astronomyMath';

interface ParticleBurstProps {
  triggerKey: number;
  color?: string;
  count?: number;
  reducedMotion?: boolean;
}

export function ParticleBurst({
  triggerKey,
  color = '#38bdf8',
  count = 160,
  reducedMotion = false,
}: ParticleBurstProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const ageRef = useRef(10);

  const { geometry, material, velocities } = useMemo(() => {
    const rand = seededRandom(404 + count);
    const positions = new Float32Array(count * 3);
    const vels = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const speed = 3 + rand() * 8;
      vels[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      vels[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
      vels[i * 3 + 2] = Math.cos(phi) * speed;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color,
      size: 0.14,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat, velocities: vels };
  }, [count, color]);

  useEffect(() => {
    if (reducedMotion || triggerKey === 0) return;
    ageRef.current = 0;
    const attr = geometry.getAttribute('position') as THREE.BufferAttribute;
    attr.array.fill(0);
    attr.needsUpdate = true;
  }, [triggerKey, geometry, reducedMotion]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    if (reducedMotion || ageRef.current > 1.4) {
      material.opacity = 0;
      return;
    }
    const dt = Math.min(delta, 0.05);
    ageRef.current += dt;
    const progress = ageRef.current / 1.4;
    material.opacity = Math.max(0, (1 - progress) * 0.85);

    const attr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3] += velocities[i * 3] * dt * (1 - progress * 0.6);
      arr[i * 3 + 1] += velocities[i * 3 + 1] * dt * (1 - progress * 0.6);
      arr[i * 3 + 2] += velocities[i * 3 + 2] * dt * (1 - progress * 0.6);
    }
    attr.needsUpdate = true;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
}
