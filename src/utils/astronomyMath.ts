import type { QualityPreset } from '../data/solarSystemData';
import type { SearchCatalogItem } from '../data/catalog';

export interface QualityBudget {
  dprMax: number;
  starCount: number;
  galaxyParticleCount: number;
  nebulaLayers: number;
  sphereSegments: number;
  enableBloom: boolean;
}

export function getQualityBudget(
  preset: QualityPreset,
  isMobile: boolean,
  isSoftwareGl: boolean
): QualityBudget {
  const mobileScale = isMobile ? 0.55 : 1.0;

  if (isSoftwareGl) {
    // Keep scene structure identical while capping multi-pass/pixel cost on CPU WebGL
    const baseStars = preset === 'low' ? 1400 : preset === 'medium' ? 2400 : 3200;
    const baseGalaxy = preset === 'low' ? 3500 : preset === 'medium' ? 6000 : 8000;
    return {
      dprMax: 1,
      starCount: Math.round(baseStars * mobileScale),
      galaxyParticleCount: Math.round(baseGalaxy * mobileScale),
      nebulaLayers: preset === 'low' ? 2 : 3,
      sphereSegments: preset === 'low' ? 28 : 40,
      enableBloom: false,
    };
  }

  switch (preset) {
    case 'low':
      return {
        dprMax: 1,
        starCount: Math.round(2200 * mobileScale),
        galaxyParticleCount: Math.round(6000 * mobileScale),
        nebulaLayers: 2,
        sphereSegments: 32,
        enableBloom: false,
      };
    case 'medium':
      return {
        dprMax: 1.5,
        starCount: Math.round(4500 * mobileScale),
        galaxyParticleCount: Math.round(12000 * mobileScale),
        nebulaLayers: 3,
        sphereSegments: 48,
        enableBloom: true,
      };
    case 'high':
    default:
      return {
        dprMax: 2,
        starCount: Math.round(7500 * mobileScale),
        galaxyParticleCount: Math.round(20000 * mobileScale),
        nebulaLayers: 4,
        sphereSegments: 64,
        enableBloom: true,
      };
  }
}

export function computeOrbitalPosition(
  orbitRadius: number,
  initialAngle: number,
  orbitalSpeed: number,
  simTime: number
): [number, number, number] {
  if (orbitRadius <= 0) return [0, 0, 0];
  const angle = initialAngle + simTime * orbitalSpeed;
  return [Math.cos(angle) * orbitRadius, 0, Math.sin(angle) * orbitRadius];
}

export function computePlanetCameraView(
  planetPosition: [number, number, number],
  planetRadius: number
): { position: [number, number, number]; target: [number, number, number] } {
  const [px, py, pz] = planetPosition;
  const dist = Math.max(planetRadius * 4.4, 2.8);
  const len = Math.hypot(px, pz) || 1;
  // Offset slightly outward & above the orbital plane so the sunlit hemisphere faces camera
  const dirX = px / len;
  const dirZ = pz / len;
  const camX = px + dirX * dist * 0.78 - dirZ * dist * 0.55;
  const camY = py + dist * 0.42;
  const camZ = pz + dirZ * dist * 0.78 + dirX * dist * 0.55;
  return {
    position: [camX, camY, camZ],
    target: [px, py, pz],
  };
}

export function filterCatalog(catalog: SearchCatalogItem[], query: string): SearchCatalogItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return catalog;
  return catalog.filter(
    (item) =>
      item.name.toLowerCase().includes(normalized) ||
      item.category.toLowerCase().includes(normalized) ||
      item.description.toLowerCase().includes(normalized) ||
      item.keywords.some((kw) => kw.includes(normalized))
  );
}

export function clampSimulationSpeed(speed: number): number {
  if (!Number.isFinite(speed)) return 1;
  return Math.min(4, Math.max(0.1, Number(speed.toFixed(2))));
}

export function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
