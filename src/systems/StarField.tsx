import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { starfieldFragmentShader, starfieldVertexShader } from '../shaders/starfieldShaders';
import { seededRandom } from '../utils/astronomyMath';

interface StarFieldProps {
  count?: number;
  radius?: number;
  speedMultiplier?: number;
  reducedMotion?: boolean;
  seed?: number;
}

const STAR_PALETTE = [
  new THREE.Color('#dbeafe'), // O/B blue-white
  new THREE.Color('#93c5fd'), // A/B cyan-blue
  new THREE.Color('#f8fafc'), // F white
  new THREE.Color('#fef3c7'), // G warm yellow-white
  new THREE.Color('#fdba74'), // K orange giant
  new THREE.Color('#c4b5fd'), // faint violet tint
];

export function StarField({
  count = 4000,
  radius = 180,
  speedMultiplier = 1,
  reducedMotion = false,
  seed = 1337,
}: StarFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const { gl } = useThree();

  const { geometry, material } = useMemo(() => {
    const rand = seededRandom(seed);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const brightness = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const u = rand();
      const v = rand();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = radius * (0.35 + 0.65 * Math.cbrt(rand()));

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const c = STAR_PALETTE[Math.floor(rand() * STAR_PALETTE.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      const mag = rand();
      sizes[i] = mag > 0.94 ? 2.4 + rand() * 1.8 : 0.7 + rand() * 1.5;
      phases[i] = rand() * Math.PI * 2;
      brightness[i] = 0.45 + rand() * 0.55;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aBrightness', new THREE.BufferAttribute(brightness, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: gl.getPixelRatio() },
        uTwinkleStrength: { value: reducedMotion ? 0 : 0.7 },
      },
      vertexShader: starfieldVertexShader,
      fragmentShader: starfieldFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, [count, radius, seed, gl, reducedMotion]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    if (!reducedMotion) {
      material.uniforms.uTime.value += dt * speedMultiplier;
      if (pointsRef.current) {
        pointsRef.current.rotation.y += dt * 0.008 * speedMultiplier;
      }
    }
    material.uniforms.uPixelRatio.value = gl.getPixelRatio();
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
}
