import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CosmicRegionData } from '../data/destinationsData';
import { StarField } from '../systems/StarField';
import { supernovaFragmentShader, supernovaVertexShader } from '../shaders/supernovaShaders';
import { seededRandom, type QualityBudget } from '../utils/astronomyMath';

interface DeepSpaceSceneProps {
  preset: CosmicRegionData;
  budget: QualityBudget;
  speedMultiplier: number;
  paused: boolean;
  reducedMotion: boolean;
}

const TRAPPIST_RADII = [2.4, 3.3, 4.3, 5.5, 6.9, 8.4, 10.2];
const TRAPPIST_COLORS = ['#94a3b8', '#f59e0b', '#38bdf8', '#22d3ee', '#34d399', '#60a5fa', '#cbd5e1'];

export function DeepSpaceScene({
  preset,
  budget,
  speedMultiplier,
  paused,
  reducedMotion,
}: DeepSpaceSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const exoPlanetsRef = useRef<(THREE.Mesh | null)[]>([]);
  const elapsedRef = useRef(0);

  // 1. Globular Cluster points
  const clusterBundle = useMemo(() => {
    const count = Math.round(budget.galaxyParticleCount * 0.55);
    const rand = seededRandom(1101);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cCore = new THREE.Color('#fef3c7');
    const cEdge = new THREE.Color('#93c5fd');
    const work = new THREE.Color();

    for (let i = 0; i < count; i++) {
      // King-profile radial concentration
      const r = Math.pow(rand(), 2.2) * 9.5;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      work.copy(cCore).lerp(cEdge, Math.min(1, r / 8.0));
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
          gl_PointSize = clamp(32.0 / max(-mvPos.z, 1.0), 1.6, 7.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float a = pow(max(1.0 - d * 2.0, 0.0), 2.1);
          gl_FragColor = vec4(vColor, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geo, mat };
  }, [budget.galaxyParticleCount]);

  // 2. Supernova Remnant ShaderMaterial
  const supernovaMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorInner: { value: new THREE.Color('#38bdf8') },
        uColorOuter: { value: new THREE.Color('#fb7185') },
      },
      vertexShader: supernovaVertexShader,
      fragmentShader: supernovaFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
  }, []);

  // 3. Cosmic Web Filaments & Supercluster Nodes
  const cosmicWebBundle = useMemo(() => {
    const rand = seededRandom(2049);
    const nodeCount = 26;
    const nodes: THREE.Vector3[] = [];
    for (let i = 0; i < nodeCount; i++) {
      nodes.push(
        new THREE.Vector3(
          (rand() - 0.5) * 20,
          (rand() - 0.5) * 14,
          (rand() - 0.5) * 18
        )
      );
    }

    const linePositions: number[] = [];
    const lineColors: number[] = [];
    const cA = new THREE.Color('#6366f1');
    const cB = new THREE.Color('#38bdf8');

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dist = nodes[i].distanceTo(nodes[j]);
        if (dist < 8.8) {
          linePositions.push(nodes[i].x, nodes[i].y, nodes[i].z);
          linePositions.push(nodes[j].x, nodes[j].y, nodes[j].z);
          lineColors.push(cA.r, cA.g, cA.b, cB.r, cB.g, cB.b);
        }
      }
    }

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    lineGeo.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));
    const lineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
    });

    const nodePositions = new Float32Array(nodeCount * 3);
    nodes.forEach((n, idx) => {
      nodePositions[idx * 3] = n.x;
      nodePositions[idx * 3 + 1] = n.y;
      nodePositions[idx * 3 + 2] = n.z;
    });
    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
    const nodeMat = new THREE.ShaderMaterial({
      vertexShader: `
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(120.0 / max(-mvPos.z, 1.0), 4.0, 14.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float a = pow(max(1.0 - d * 2.0, 0.0), 2.2);
          gl_FragColor = vec4(vec3(0.99, 0.88, 0.28), a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { lineGeo, lineMat, nodeGeo, nodeMat };
  }, []);

  useEffect(() => {
    return () => {
      clusterBundle.geo.dispose();
      clusterBundle.mat.dispose();
      supernovaMat.dispose();
      cosmicWebBundle.lineGeo.dispose();
      cosmicWebBundle.lineMat.dispose();
      cosmicWebBundle.nodeGeo.dispose();
      cosmicWebBundle.nodeMat.dispose();
    };
  }, [clusterBundle, supernovaMat, cosmicWebBundle]);

  useFrame((_, delta) => {
    if (paused || reducedMotion) return;
    const dt = Math.min(delta, 0.1) * speedMultiplier;
    elapsedRef.current += dt;
    supernovaMat.uniforms.uTime.value = elapsedRef.current;

    if (groupRef.current && preset.id !== 'exoplanet-system') {
      groupRef.current.rotation.y += dt * 0.08;
    }

    if (preset.id === 'exoplanet-system') {
      TRAPPIST_RADII.forEach((r, idx) => {
        const mesh = exoPlanetsRef.current[idx];
        if (!mesh) return;
        const speed = 1.6 / Math.pow(r, 1.15);
        const angle = idx * 0.9 + elapsedRef.current * speed;
        mesh.position.set(Math.cos(angle) * r, 0, Math.sin(angle) * r);
      });
    }
  });

  return (
    <group>
      <StarField
        count={Math.round(budget.starCount * 0.6)}
        radius={170}
        speedMultiplier={paused ? 0 : speedMultiplier * 0.2}
        reducedMotion={reducedMotion}
        seed={1404}
      />

      <group ref={groupRef}>
        {preset.id === 'globular-cluster' && (
          <points geometry={clusterBundle.geo} material={clusterBundle.mat} />
        )}

        {preset.id === 'supernova-remnant' && (
          <group>
            {/* Central spinning pulsar core */}
            <mesh>
              <sphereGeometry args={[0.35, 24, 24]} />
              <meshBasicMaterial color="#e0f2fe" />
            </mesh>
            {/* Pulsar polar beam */}
            <mesh rotation={[0.45, 0, 0.35]}>
              <cylinderGeometry args={[0.06, 0.06, 13, 16]} />
              <meshBasicMaterial
                color="#38bdf8"
                transparent
                opacity={0.55}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            {/* Expanding filamentary shock shell */}
            <mesh material={supernovaMat}>
              <icosahedronGeometry args={[5.4, 5]} />
            </mesh>
            <mesh material={supernovaMat} scale={0.74} rotation={[0.6, 0.8, 0.2]}>
              <icosahedronGeometry args={[5.4, 4]} />
            </mesh>
          </group>
        )}

        {preset.id === 'exoplanet-system' && (
          <group>
            {/* Ultra-cool M8V Red Dwarf Host Star */}
            <mesh>
              <sphereGeometry args={[1.15, 36, 36]} />
              <meshBasicMaterial color="#ff5a26" />
            </mesh>
            <pointLight position={[0, 0, 0]} intensity={2.4} color="#ff8552" distance={40} />
            {TRAPPIST_RADII.map((r, idx) => (
              <group key={r}>
                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[r - 0.02, r + 0.02, 72]} />
                  <meshBasicMaterial color="#334155" transparent opacity={0.45} side={THREE.DoubleSide} />
                </mesh>
                <mesh
                  ref={(el) => {
                    exoPlanetsRef.current[idx] = el;
                  }}
                  position={[Math.cos(idx * 0.9) * r, 0, Math.sin(idx * 0.9) * r]}
                >
                  <sphereGeometry args={[0.24 + (idx % 3) * 0.07, 24, 24]} />
                  <meshStandardMaterial color={TRAPPIST_COLORS[idx]} roughness={0.65} metalness={0.08} />
                </mesh>
              </group>
            ))}
          </group>
        )}

        {preset.id === 'cosmic-web' && (
          <group>
            <lineSegments geometry={cosmicWebBundle.lineGeo} material={cosmicWebBundle.lineMat} />
            <points geometry={cosmicWebBundle.nodeGeo} material={cosmicWebBundle.nodeMat} />
          </group>
        )}
      </group>
    </group>
  );
}
