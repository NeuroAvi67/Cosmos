import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  accretionDiskFragmentShader,
  accretionDiskVertexShader,
  gravitationalLensFragmentShader,
  gravitationalLensVertexShader,
} from '../shaders/blackHoleShaders';
import { seededRandom } from '../utils/astronomyMath';

interface BlackHoleProps {
  palette?: [string, string, string];
  speedMultiplier?: number;
  reducedMotion?: boolean;
  particleCount?: number;
}

export function BlackHole({
  palette = ['#f59e0b', '#38bdf8', '#8b5cf6'],
  speedMultiplier = 1,
  reducedMotion = false,
  particleCount = 1200,
}: BlackHoleProps) {
  const particleGroupRef = useRef<THREE.Points>(null);

  const accretionMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uInnerRadius: { value: 2.35 },
        uOuterRadius: { value: 7.4 },
        uHotColor: { value: new THREE.Color('#fff4d6') },
        uMidColor: { value: new THREE.Color(palette[0]) },
        uCoolColor: { value: new THREE.Color(palette[2]) },
      },
      vertexShader: accretionDiskVertexShader,
      fragmentShader: accretionDiskFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
  }, [palette]);

  const lensMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uRingColor: { value: new THREE.Color(palette[0]) },
        uHaloColor: { value: new THREE.Color(palette[1]) },
      },
      vertexShader: gravitationalLensVertexShader,
      fragmentShader: gravitationalLensFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [palette]);

  const { particleGeo, particleMat } = useMemo(() => {
    const rand = seededRandom(909);
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cHot = new THREE.Color(palette[0]);
    const cCool = new THREE.Color(palette[1]);
    const work = new THREE.Color();

    for (let i = 0; i < particleCount; i++) {
      const r = 2.6 + Math.pow(rand(), 1.4) * 6.5;
      const angle = rand() * Math.PI * 2;
      const y = (rand() - 0.5) * (0.45 + (r / 9) * 0.9);
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * r;

      work.copy(cHot).lerp(cCool, (r - 2.6) / 6.5);
      colors[i * 3] = work.r;
      colors[i * 3 + 1] = work.g;
      colors[i * 3 + 2] = work.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.ShaderMaterial({
      uniforms: {},
      vertexShader: `
        attribute vec3 aColor;
        varying vec3 vColor;
        void main() {
          vColor = aColor;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(28.0 / max(-mvPos.z, 1.0), 1.5, 6.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float alpha = pow(max(1.0 - d * 2.0, 0.0), 2.0) * 0.85;
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { particleGeo: geo, particleMat: mat };
  }, [particleCount, palette]);

  useEffect(() => {
    return () => {
      accretionMaterial.dispose();
      lensMaterial.dispose();
      particleGeo.dispose();
      particleMat.dispose();
    };
  }, [accretionMaterial, lensMaterial, particleGeo, particleMat]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.1) * speedMultiplier;
    accretionMaterial.uniforms.uTime.value += dt;
    lensMaterial.uniforms.uTime.value += dt;
    if (particleGroupRef.current) {
      particleGroupRef.current.rotation.y += dt * 0.42;
    }
  });

  return (
    <group>
      {/* Event Horizon Dark Core */}
      <mesh renderOrder={2}>
        <sphereGeometry args={[2.0, 48, 48]} />
        <meshBasicMaterial color="#000000" />
      </mesh>

      {/* Einstein-Ring Gravitational Lensing Halo */}
      <mesh material={lensMaterial} renderOrder={3}>
        <sphereGeometry args={[2.42, 48, 48]} />
      </mesh>

      {/* Primary Equatorial Accretion Disk */}
      <mesh rotation={[-Math.PI / 2 + 0.14, 0, 0]} material={accretionMaterial} renderOrder={1}>
        <ringGeometry args={[2.35, 7.4, 96, 8]} />
      </mesh>

      {/* Secondary Lensed Upper/Lower Arc Ring */}
      <mesh rotation={[0.18, 0.35, 0]} material={accretionMaterial} renderOrder={1}>
        <ringGeometry args={[2.28, 4.15, 72, 4]} />
      </mesh>

      {/* Relativistic Polar Jets (originating from poles outside event horizon) */}
      <mesh position={[0, 4.7, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.85, 5.4, 32, 1, true]} />
        <meshBasicMaterial
          color={palette[1]}
          transparent
          opacity={0.11}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[0, -4.7, 0]}>
        <coneGeometry args={[0.85, 5.4, 32, 1, true]} />
        <meshBasicMaterial
          color={palette[1]}
          transparent
          opacity={0.11}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Surrounding Infalling Plasma Particles */}
      <points ref={particleGroupRef} geometry={particleGeo} material={particleMat} />
    </group>
  );
}
