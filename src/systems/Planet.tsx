import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { CelestialBodyData } from '../data/solarSystemData';
import { createProceduralPlanetTextures } from '../utils/proceduralTextures';
import { atmosphereFragmentShader, atmosphereVertexShader } from '../shaders/planetAtmosphereShaders';
import { computeOrbitalPosition } from '../utils/astronomyMath';

interface PlanetProps {
  data: CelestialBodyData;
  simTimeRef: React.MutableRefObject<number>;
  speedMultiplier: number;
  paused: boolean;
  reducedMotion: boolean;
  sphereSegments: number;
  isSelected: boolean;
  onSelect: (body: CelestialBodyData, worldPos: [number, number, number]) => void;
  registerWorldPos: (id: string, pos: [number, number, number]) => void;
}

export function Planet({
  data,
  simTimeRef,
  speedMultiplier,
  paused,
  reducedMotion,
  sphereSegments,
  isSelected,
  onSelect,
  registerWorldPos,
}: PlanetProps) {
  const groupRef = useRef<THREE.Group>(null);
  const planetMeshRef = useRef<THREE.Mesh>(null);
  const cloudMeshRef = useRef<THREE.Mesh>(null);
  const moonPivotRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const { gl } = useThree();

  const viz = data.visualization;
  const tiltRad = THREE.MathUtils.degToRad(data.scientificData.axialTiltDeg);

  const textures = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    return createProceduralPlanetTextures(
      data.id,
      viz.primaryColor,
      viz.secondaryColor,
      viz.accentColor,
      {
        hasClouds: viz.hasClouds,
        hasRings: viz.hasRings,
        maxAnisotropy: maxAniso,
      }
    );
  }, [data.id, viz.primaryColor, viz.secondaryColor, viz.accentColor, viz.hasClouds, viz.hasRings, gl]);

  const atmosphereMaterial = useMemo(() => {
    if (!viz.atmosphereColor) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uAtmosphereColor: { value: new THREE.Color(viz.atmosphereColor) },
        uSunDirection: { value: new THREE.Vector3(-1, 0.2, 0) },
        uIntensity: { value: data.id === 'earth' ? 0.95 : 0.65 },
      },
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
    });
  }, [viz.atmosphereColor, data.id]);

  // Radial-mapped ring geometry so 1D radial texture maps cleanly from inner to outer radius
  const ringGeometry = useMemo(() => {
    if (!viz.hasRings) return null;
    const inner = viz.radiusScene * (viz.ringInnerMultiplier ?? 1.35);
    const outer = viz.radiusScene * (viz.ringOuterMultiplier ?? 2.35);
    const geo = new THREE.RingGeometry(inner, outer, 96, 1);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const v3 = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i);
      const r = v3.length();
      const t = (r - inner) / Math.max(outer - inner, 0.001);
      uv.setXY(i, t, 0.5);
    }
    return geo;
  }, [viz.hasRings, viz.radiusScene, viz.ringInnerMultiplier, viz.ringOuterMultiplier]);

  const orbitLine = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const segs = 128;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * viz.orbitRadiusScene, 0, Math.sin(a) * viz.orbitRadiusScene));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: '#334155',
      transparent: true,
      opacity: 0.34,
    });
    return new THREE.Line(geo, mat);
  }, [viz.orbitRadiusScene]);

  useEffect(() => {
    const mat = orbitLine.material as THREE.LineBasicMaterial;
    mat.color.set(isSelected || hovered ? '#38bdf8' : '#334155');
    mat.opacity = isSelected || hovered ? 0.72 : 0.34;
  }, [orbitLine, isSelected, hovered]);

  useEffect(() => {
    return () => {
      textures.dispose();
      atmosphereMaterial?.dispose();
      ringGeometry?.dispose();
      orbitLine.geometry.dispose();
      (orbitLine.material as THREE.LineBasicMaterial).dispose();
    };
  }, [textures, atmosphereMaterial, ringGeometry, orbitLine]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame((_, delta) => {
    const t = simTimeRef.current;
    const pos = computeOrbitalPosition(
      viz.orbitRadiusScene,
      viz.initialAngleRad,
      viz.orbitalSpeedRad,
      t
    );
    registerWorldPos(data.id, pos);

    if (groupRef.current) {
      groupRef.current.position.set(pos[0], pos[1], pos[2]);
    }

    if (atmosphereMaterial) {
      const len = Math.hypot(pos[0], pos[2]) || 1;
      atmosphereMaterial.uniforms.uSunDirection.value.set(-pos[0] / len, 0.15, -pos[2] / len);
    }

    if (!paused && !reducedMotion) {
      const dt = Math.min(delta, 0.1) * speedMultiplier;
      if (planetMeshRef.current) {
        planetMeshRef.current.rotation.y += viz.rotationSpeedRad * dt;
      }
      if (cloudMeshRef.current) {
        cloudMeshRef.current.rotation.y += viz.rotationSpeedRad * 1.18 * dt;
      }
      if (moonPivotRef.current) {
        moonPivotRef.current.rotation.y += 1.45 * dt;
      }
    }
  });

  const handleSelect = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    const pos = computeOrbitalPosition(
      viz.orbitRadiusScene,
      viz.initialAngleRad,
      viz.orbitalSpeedRad,
      simTimeRef.current
    );
    onSelect(data, pos);
  };

  return (
    <group>
      {/* Orbital path line */}
      <primitive object={orbitLine} />

      <group ref={groupRef}>
        {/* Tilted axial body assembly */}
        <group rotation={[0, 0, tiltRad]}>
          <mesh
            ref={planetMeshRef}
            onClick={handleSelect}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered(true);
            }}
            onPointerOut={() => setHovered(false)}
          >
            <sphereGeometry args={[viz.radiusScene, sphereSegments, sphereSegments]} />
            <meshStandardMaterial
              map={textures.albedoMap}
              bumpMap={textures.bumpMap}
              bumpScale={data.id === 'mercury' || data.id === 'mars' ? 0.035 : 0.015}
              roughness={data.id === 'earth' ? 0.58 : 0.82}
              metalness={0.05}
            />
          </mesh>

          {/* Earth Cloud Deck */}
          {viz.hasClouds && textures.cloudMap && (
            <mesh ref={cloudMeshRef} scale={1.018}>
              <sphereGeometry args={[viz.radiusScene, sphereSegments, sphereSegments]} />
              <meshStandardMaterial
                map={textures.cloudMap}
                transparent
                opacity={0.78}
                depthWrite={false}
                roughness={0.9}
              />
            </mesh>
          )}

          {/* Atmospheric Scattering Rim */}
          {atmosphereMaterial && (
            <mesh scale={1.065} material={atmosphereMaterial}>
              <sphereGeometry args={[viz.radiusScene, sphereSegments, sphereSegments]} />
            </mesh>
          )}

          {/* Planetary Ring System (Saturn / Uranus) */}
          {viz.hasRings && ringGeometry && textures.ringMap && (
            <mesh
              geometry={ringGeometry}
              rotation={[-Math.PI / 2, 0, 0]}
              onClick={handleSelect}
            >
              <meshStandardMaterial
                map={textures.ringMap}
                transparent
                side={THREE.DoubleSide}
                depthWrite={false}
                roughness={0.75}
                metalness={0.05}
              />
            </mesh>
          )}
        </group>

        {/* Earth's Moon */}
        {data.id === 'earth' && (
          <group ref={moonPivotRef} rotation={[0.09, 0, 0.05]}>
            <mesh position={[viz.radiusScene * 2.25, 0, 0]}>
              <sphereGeometry args={[viz.radiusScene * 0.27, 24, 24]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.92} metalness={0.02} />
            </mesh>
          </group>
        )}

        {/* Selection / Hover Reticle Ring */}
        {(isSelected || hovered) && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry
              args={[
                viz.radiusScene * (viz.hasRings ? (viz.ringOuterMultiplier ?? 2.45) + 0.14 : 1.38),
                viz.radiusScene * (viz.hasRings ? (viz.ringOuterMultiplier ?? 2.45) + 0.19 : 1.44),
                64,
              ]}
            />
            <meshBasicMaterial
              color={isSelected ? '#38bdf8' : '#eab308'}
              transparent
              opacity={isSelected ? 0.8 : 0.6}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}
