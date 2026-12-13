import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { nebulaFragmentShader, nebulaVertexShader } from '../shaders/nebulaShaders';
import { seededRandom } from '../utils/astronomyMath';

interface NebulaProps {
  colors?: [string, string, string];
  layers?: number;
  scale?: number;
  opacity?: number;
  density?: number;
  speedMultiplier?: number;
  reducedMotion?: boolean;
  position?: [number, number, number];
  seed?: number;
}

export function Nebula({
  colors = ['#38bdf8', '#8b5cf6', '#f43f5e'],
  layers = 3,
  scale = 18,
  opacity = 0.58,
  density = 1.2,
  speedMultiplier = 1,
  reducedMotion = false,
  position = [0, 0, 0],
  seed = 11,
}: NebulaProps) {
  const groupRef = useRef<THREE.Group>(null);

  const layerConfigs = useMemo(() => {
    const rand = seededRandom(seed);
    const items: {
      geometry: THREE.PlaneGeometry;
      material: THREE.ShaderMaterial;
      rotation: [number, number, number];
      offset: [number, number, number];
      layerScale: number;
    }[] = [];

    for (let i = 0; i < layers; i++) {
      const geo = new THREE.PlaneGeometry(scale, scale, 1, 1);
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: i * 1.7 },
          uOpacity: { value: opacity / Math.max(1, layers * 0.65) },
          uDensity: { value: density + i * 0.35 },
          uSeed: { value: seed + i * 4.3 },
          uColorA: { value: new THREE.Color(colors[0]) },
          uColorB: { value: new THREE.Color(colors[1]) },
          uColorC: { value: new THREE.Color(colors[2]) },
        },
        vertexShader: nebulaVertexShader,
        fragmentShader: nebulaFragmentShader,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });

      items.push({
        geometry: geo,
        material: mat,
        rotation: [
          (rand() - 0.5) * 0.9,
          (rand() - 0.5) * 1.1,
          (rand() - 0.5) * Math.PI,
        ],
        offset: [
          (rand() - 0.5) * scale * 0.16,
          (rand() - 0.5) * scale * 0.14,
          (i - layers / 2) * 1.6,
        ],
        layerScale: 0.85 + rand() * 0.4,
      });
    }
    return items;
  }, [colors, layers, scale, opacity, density, seed]);

  useEffect(() => {
    return () => {
      layerConfigs.forEach((l) => {
        l.geometry.dispose();
        l.material.dispose();
      });
    };
  }, [layerConfigs]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.1) * speedMultiplier;
    layerConfigs.forEach((layer, idx) => {
      layer.material.uniforms.uTime.value += dt * (0.8 + idx * 0.15);
    });
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.025;
      groupRef.current.rotation.z += dt * 0.008;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {layerConfigs.map((layer, idx) => (
        <mesh
          key={idx}
          geometry={layer.geometry}
          material={layer.material}
          position={layer.offset}
          rotation={layer.rotation}
          scale={layer.layerScale}
        />
      ))}
    </group>
  );
}
