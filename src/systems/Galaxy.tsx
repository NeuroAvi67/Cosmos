import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { galaxyFragmentShader, galaxyVertexShader } from '../shaders/galaxyShaders';
import { seededRandom } from '../utils/astronomyMath';

export type GalaxyMorphology = 'spiral' | 'elliptical' | 'irregular';

interface GalaxyProps {
  morphology?: GalaxyMorphology;
  count?: number;
  radius?: number;
  colors?: [string, string, string];
  speedMultiplier?: number;
  reducedMotion?: boolean;
  seed?: number;
}

export function Galaxy({
  morphology = 'spiral',
  count = 14000,
  radius = 12,
  colors = ['#fde047', '#38bdf8', '#8b5cf6'],
  speedMultiplier = 1,
  reducedMotion = false,
  seed = 777,
}: GalaxyProps) {
  const { gl } = useThree();

  const { geometry, material } = useMemo(() => {
    const rand = seededRandom(seed + morphology.length * 31);
    const positions = new Float32Array(count * 3);
    const starColors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const randoms = new Float32Array(count);

    const coreColor = new THREE.Color(colors[0]);
    const armColor = new THREE.Color(colors[1]);
    const outerColor = new THREE.Color(colors[2]);
    const work = new THREE.Color();

    const spiralArms = 4;

    // Precompute starburst knots for irregular galaxies
    const knots = [
      new THREE.Vector3(-3.2, 0.5, 1.4),
      new THREE.Vector3(2.8, -0.4, -1.8),
      new THREE.Vector3(0.4, 0.9, 3.1),
      new THREE.Vector3(-1.5, -0.8, -2.9),
      new THREE.Vector3(4.5, 0.3, 1.9),
    ];

    for (let i = 0; i < count; i++) {
      let x = 0;
      let y = 0;
      let z = 0;
      let radialNorm = 0;

      if (morphology === 'spiral') {
        const r = Math.pow(rand(), 1.35) * radius;
        radialNorm = r / radius;
        const armIndex = i % spiralArms;
        const armAngle = (armIndex / spiralArms) * Math.PI * 2;
        const spinAngle = r * 0.55;
        const scatter = (1.0 - radialNorm * 0.4) * 0.72;
        const dx = Math.pow(rand(), 2.2) * (rand() < 0.5 ? 1 : -1) * scatter * r * 0.35;
        const dz = Math.pow(rand(), 2.2) * (rand() < 0.5 ? 1 : -1) * scatter * r * 0.35;
        const dy = (rand() - 0.5) * (1.2 - radialNorm * 0.7) * 0.9;

        x = Math.cos(armAngle + spinAngle) * r + dx;
        y = dy;
        z = Math.sin(armAngle + spinAngle) * r + dz;
      } else if (morphology === 'elliptical') {
        const r = Math.pow(rand(), 1.9) * radius * 0.88;
        radialNorm = r / (radius * 0.88);
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        x = r * Math.sin(phi) * Math.cos(theta) * 1.25;
        y = r * Math.sin(phi) * Math.sin(theta) * 0.78;
        z = r * Math.cos(phi) * 0.96;
      } else {
        // Irregular starburst knots + tidal halo
        const useKnot = rand() < 0.72;
        if (useKnot) {
          const knot = knots[Math.floor(rand() * knots.length)];
          const spread = Math.pow(rand(), 1.5) * 3.8;
          const theta = rand() * Math.PI * 2;
          const phi = Math.acos(2 * rand() - 1);
          x = knot.x + spread * Math.sin(phi) * Math.cos(theta);
          y = knot.y + spread * Math.sin(phi) * Math.sin(theta) * 0.65;
          z = knot.z + spread * Math.cos(phi);
          radialNorm = Math.min(1, spread / 3.8);
        } else {
          const r = rand() * radius * 0.95;
          const theta = rand() * Math.PI * 2;
          x = Math.cos(theta) * r * (0.7 + rand() * 0.5);
          y = (rand() - 0.5) * 3.2;
          z = Math.sin(theta) * r * (0.7 + rand() * 0.5);
          radialNorm = r / radius;
        }
      }

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      if (radialNorm < 0.35) {
        work.copy(coreColor).lerp(armColor, radialNorm / 0.35);
      } else {
        work.copy(armColor).lerp(outerColor, (radialNorm - 0.35) / 0.65);
      }
      starColors[i * 3] = work.r;
      starColors[i * 3 + 1] = work.g;
      starColors[i * 3 + 2] = work.b;

      sizes[i] = radialNorm < 0.15 ? 2.4 + rand() * 1.6 : 1.0 + rand() * 1.7;
      randoms[i] = rand();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(starColors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: gl.getPixelRatio() },
        uSpinSpeed: { value: morphology === 'spiral' ? 0.18 : 0.05 },
      },
      vertexShader: galaxyVertexShader,
      fragmentShader: galaxyFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, [morphology, count, radius, colors, seed, gl]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    if (!reducedMotion) {
      const dt = Math.min(delta, 0.1) * speedMultiplier;
      material.uniforms.uTime.value += dt;
    }
    material.uniforms.uPixelRatio.value = gl.getPixelRatio();
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
