import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  PLANETS_DATA,
  SUN_DATA,
  type CelestialBodyData,
} from '../data/solarSystemData';
import { Planet } from '../systems/Planet';
import { StarField } from '../systems/StarField';
import {
  sunCoronaFragmentShader,
  sunCoronaVertexShader,
  sunSurfaceFragmentShader,
  sunSurfaceVertexShader,
} from '../shaders/sunShaders';
import { seededRandom, type QualityBudget } from '../utils/astronomyMath';

interface SolarSystemSceneProps {
  budget: QualityBudget;
  speedMultiplier: number;
  paused: boolean;
  reducedMotion: boolean;
  selectedBodyId: string | null;
  onSelectBody: (body: CelestialBodyData, worldPos: [number, number, number]) => void;
  simTimeRef: React.MutableRefObject<number>;
  bodyPositionsRef: React.MutableRefObject<Record<string, [number, number, number]>>;
}

export function SolarSystemScene({
  budget,
  speedMultiplier,
  paused,
  reducedMotion,
  selectedBodyId,
  onSelectBody,
  simTimeRef,
  bodyPositionsRef,
}: SolarSystemSceneProps) {
  const sunMeshRef = useRef<THREE.Mesh>(null);
  const asteroidBeltRef = useRef<THREE.InstancedMesh>(null);

  const sunSurfaceMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uCoreColor: { value: new THREE.Color('#fff5cc') },
        uMidColor: { value: new THREE.Color('#ff9d2e') },
        uDarkColor: { value: new THREE.Color('#b83300') },
      },
      vertexShader: sunSurfaceVertexShader,
      fragmentShader: sunSurfaceFragmentShader,
    });
  }, []);

  const sunCoronaMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uGlowColor: { value: new THREE.Color('#ff9d2e') },
        uIntensity: { value: 0.9 },
      },
      vertexShader: sunCoronaVertexShader,
      fragmentShader: sunCoronaFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    });
  }, []);

  const asteroidCount = Math.round(budget.starCount * 0.14);

  useEffect(() => {
    const mesh = asteroidBeltRef.current;
    if (!mesh) return;
    const rand = seededRandom(515);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    for (let i = 0; i < asteroidCount; i++) {
      const r = 23.8 + rand() * 2.8;
      const angle = rand() * Math.PI * 2;
      const y = (rand() - 0.5) * 0.85;
      dummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      const s = 0.04 + rand() * 0.09;
      dummy.scale.set(s * 1.2, s * 0.8, s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      const shade = 0.42 + rand() * 0.25;
      color.setRGB(shade, shade * 0.94, shade * 0.88);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [asteroidCount]);

  useEffect(() => {
    return () => {
      sunSurfaceMaterial.dispose();
      sunCoronaMaterial.dispose();
    };
  }, [sunSurfaceMaterial, sunCoronaMaterial]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    if (!paused && !reducedMotion) {
      simTimeRef.current += dt * speedMultiplier;
      sunSurfaceMaterial.uniforms.uTime.value += dt * speedMultiplier;
      if (sunMeshRef.current) {
        sunMeshRef.current.rotation.y += SUN_DATA.visualization.rotationSpeedRad * dt * speedMultiplier;
      }
      if (asteroidBeltRef.current) {
        asteroidBeltRef.current.rotation.y += 0.03 * dt * speedMultiplier;
      }
    }
    bodyPositionsRef.current['sun'] = [0, 0, 0];
  });

  const registerWorldPos = (id: string, pos: [number, number, number]) => {
    bodyPositionsRef.current[id] = pos;
  };

  return (
    <group>
      <StarField
        count={Math.round(budget.starCount * 0.75)}
        radius={200}
        speedMultiplier={speedMultiplier * 0.4}
        reducedMotion={reducedMotion}
        seed={303}
      />

      {/* Solar PointLight illuminating planets realistically from center */}
      <pointLight position={[0, 0, 0]} intensity={2.6} distance={180} decay={0.25} color="#fff3dc" />

      {/* The Sun */}
      <group>
        <mesh
          ref={sunMeshRef}
          material={sunSurfaceMaterial}
          onClick={(e) => {
            e.stopPropagation();
            onSelectBody(SUN_DATA, [0, 0, 0]);
          }}
        >
          <sphereGeometry args={[SUN_DATA.visualization.radiusScene, budget.sphereSegments, budget.sphereSegments]} />
        </mesh>

        {/* Sun Corona Halo */}
        <mesh material={sunCoronaMaterial} scale={1.32}>
          <sphereGeometry args={[SUN_DATA.visualization.radiusScene, 36, 36]} />
        </mesh>

        {selectedBodyId === 'sun' && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[5.5, 5.75, 64]} />
            <meshBasicMaterial color="#eab308" transparent opacity={0.85} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>

      {/* Main Asteroid Belt (InstancedMesh) */}
      <instancedMesh ref={asteroidBeltRef} args={[undefined, undefined, asteroidCount]} frustumCulled={false}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial roughness={0.9} metalness={0.15} />
      </instancedMesh>

      {/* Eight Planets */}
      {PLANETS_DATA.map((planet) => (
        <Planet
          key={planet.id}
          data={planet}
          simTimeRef={simTimeRef}
          speedMultiplier={speedMultiplier}
          paused={paused}
          reducedMotion={reducedMotion}
          sphereSegments={budget.sphereSegments}
          isSelected={selectedBodyId === planet.id}
          onSelect={onSelectBody}
          registerWorldPos={registerWorldPos}
        />
      ))}
    </group>
  );
}
