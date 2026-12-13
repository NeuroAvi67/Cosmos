export type DestinationId =
  | 'home'
  | 'solar-system'
  | 'nebulae'
  | 'black-holes'
  | 'galaxies'
  | 'deep-space'
  | 'about';

export type QualityPreset = 'low' | 'medium' | 'high';

export interface CelestialBodyData {
  id: string;
  name: string;
  classification: string;
  summary: string;
  scientificData: {
    meanDistanceAU: string;
    equatorialRadiusKm: number;
    orbitalPeriodDays: number;
    rotationPeriodHours: number;
    axialTiltDeg: number;
    surfaceGravityMs2: number;
    meanTemperatureC: number;
    confirmedMoons: number;
    source: string;
  };
  visualization: {
    orbitRadiusScene: number;
    radiusScene: number;
    orbitalSpeedRad: number;
    rotationSpeedRad: number;
    initialAngleRad: number;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    atmosphereColor?: string;
    hasClouds?: boolean;
    hasRings?: boolean;
    ringInnerMultiplier?: number;
    ringOuterMultiplier?: number;
    artisticNote: string;
  };
}

export const SUN_DATA: CelestialBodyData = {
  id: 'sun',
  name: 'The Sun',
  classification: 'G2V Main-Sequence Star',
  summary:
    'Contains 99.86% of the Solar System mass, sustaining nuclear fusion of hydrogen into helium at ~15 million K in its core.',
  scientificData: {
    meanDistanceAU: '0.000 AU (Barycenter)',
    equatorialRadiusKm: 696340,
    orbitalPeriodDays: 0,
    rotationPeriodHours: 609.12,
    axialTiltDeg: 7.25,
    surfaceGravityMs2: 274.0,
    meanTemperatureC: 5505,
    confirmedMoons: 0,
    source: 'NASA Solar Fact Sheet (NSSDC / JPL)',
  },
  visualization: {
    orbitRadiusScene: 0,
    radiusScene: 4.4,
    orbitalSpeedRad: 0,
    rotationSpeedRad: 0.14,
    initialAngleRad: 0,
    primaryColor: '#ff9d2e',
    secondaryColor: '#fff2b2',
    accentColor: '#ff5100',
    artisticNote:
      'Rendered with a custom GLSL convective plasma shader and additive corona halo; true solar radius is ~109x Earth radius, compressed here so inner planets remain visible alongside the Sun.',
  },
};

export const PLANETS_DATA: CelestialBodyData[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    classification: 'Terrestrial Planet',
    summary:
      'The smallest and innermost planet, scarred by ancient impact basins and extreme diurnal temperature swings.',
    scientificData: {
      meanDistanceAU: '0.387 AU',
      equatorialRadiusKm: 2439.7,
      orbitalPeriodDays: 87.97,
      rotationPeriodHours: 1407.6,
      axialTiltDeg: 0.034,
      surfaceGravityMs2: 3.7,
      meanTemperatureC: 167,
      confirmedMoons: 0,
      source: 'NASA Planetary Fact Sheet / JPL Horizons',
    },
    visualization: {
      orbitRadiusScene: 8.5,
      radiusScene: 0.48,
      orbitalSpeedRad: 0.62,
      rotationSpeedRad: 0.18,
      initialAngleRad: 0.4,
      primaryColor: '#9c968e',
      secondaryColor: '#5c5852',
      accentColor: '#c9c2b8',
      artisticNote:
        'Procedural silicate cratered regolith map; orbital radius compressed relative to solar diameter.',
    },
  },
  {
    id: 'venus',
    name: 'Venus',
    classification: 'Terrestrial Planet',
    summary:
      'Enshrouded in dense sulfuric acid cloud decks and a runaway CO2 greenhouse atmosphere exceeding 460 °C.',
    scientificData: {
      meanDistanceAU: '0.723 AU',
      equatorialRadiusKm: 6051.8,
      orbitalPeriodDays: 224.7,
      rotationPeriodHours: -5832.5,
      axialTiltDeg: 177.36,
      surfaceGravityMs2: 8.87,
      meanTemperatureC: 464,
      confirmedMoons: 0,
      source: 'NASA Planetary Fact Sheet / JPL Horizons',
    },
    visualization: {
      orbitRadiusScene: 12.2,
      radiusScene: 0.88,
      orbitalSpeedRad: 0.44,
      rotationSpeedRad: -0.09,
      initialAngleRad: 1.9,
      primaryColor: '#e2b97b',
      secondaryColor: '#a8793d',
      accentColor: '#f5dcb0',
      atmosphereColor: '#f5cf86',
      artisticNote:
        'Retrograde rotation preserved (negative rotation speed); banded amber cloud deck approximated procedurally.',
    },
  },
  {
    id: 'earth',
    name: 'Earth',
    classification: 'Terrestrial Ocean World',
    summary:
      'Liquid-water world shielded by a nitrogen-oxygen atmosphere and dipolar magnetosphere supporting life.',
    scientificData: {
      meanDistanceAU: '1.000 AU',
      equatorialRadiusKm: 6378.1,
      orbitalPeriodDays: 365.256,
      rotationPeriodHours: 23.934,
      axialTiltDeg: 23.44,
      surfaceGravityMs2: 9.807,
      meanTemperatureC: 15,
      confirmedMoons: 1,
      source: 'NASA Planetary Fact Sheet / IAU',
    },
    visualization: {
      orbitRadiusScene: 16.5,
      radiusScene: 0.96,
      orbitalSpeedRad: 0.34,
      rotationSpeedRad: 0.85,
      initialAngleRad: 3.1,
      primaryColor: '#1f6feb',
      secondaryColor: '#2f8f5b',
      accentColor: '#e2e8f0',
      atmosphereColor: '#5cb8ff',
      hasClouds: true,
      artisticNote:
        'Includes an independent cloud sphere, Rayleigh-inspired Fresnel atmosphere rim, and an orbiting Moon at compressed scale.',
    },
  },
  {
    id: 'mars',
    name: 'Mars',
    classification: 'Terrestrial Planet',
    summary:
      'Iron-oxide desert world home to Olympus Mons, Valles Marineris, and seasonal carbon-dioxide polar caps.',
    scientificData: {
      meanDistanceAU: '1.524 AU',
      equatorialRadiusKm: 3396.2,
      orbitalPeriodDays: 686.98,
      rotationPeriodHours: 24.623,
      axialTiltDeg: 25.19,
      surfaceGravityMs2: 3.721,
      meanTemperatureC: -65,
      confirmedMoons: 2,
      source: 'NASA Planetary Fact Sheet / JPL Horizons',
    },
    visualization: {
      orbitRadiusScene: 21.2,
      radiusScene: 0.64,
      orbitalSpeedRad: 0.25,
      rotationSpeedRad: 0.81,
      initialAngleRad: 4.5,
      primaryColor: '#c95b36',
      secondaryColor: '#7a3119',
      accentColor: '#e8d8ce',
      atmosphereColor: '#e0895c',
      artisticNote:
        'Procedural basaltic plains, oxidized dust regions, and polar ice caps with subtle thin dust-haze rim.',
    },
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    classification: 'Gas Giant',
    summary:
      'The largest planet in the Solar System, sculpted by counter-flowing ammonia cloud belts and the Great Red Spot.',
    scientificData: {
      meanDistanceAU: '5.204 AU',
      equatorialRadiusKm: 71492,
      orbitalPeriodDays: 4332.59,
      rotationPeriodHours: 9.925,
      axialTiltDeg: 3.13,
      surfaceGravityMs2: 24.79,
      meanTemperatureC: -110,
      confirmedMoons: 95,
      source: 'NASA Planetary Fact Sheet / JPL (2024 Moon Count)',
    },
    visualization: {
      orbitRadiusScene: 29.0,
      radiusScene: 2.15,
      orbitalSpeedRad: 0.145,
      rotationSpeedRad: 1.65,
      initialAngleRad: 0.95,
      primaryColor: '#d9b38c',
      secondaryColor: '#9c623e',
      accentColor: '#c74d38',
      atmosphereColor: '#e5c69d',
      artisticNote:
        'Fastest planetary spin preserved visually; zonal atmospheric jets and anticyclonic storm rendered procedurally.',
    },
  },
  {
    id: 'saturn',
    name: 'Saturn',
    classification: 'Ringed Gas Giant',
    summary:
      'Hydrogen-helium giant encircled by an expansive ring system of water-ice particles and shepherd moons.',
    scientificData: {
      meanDistanceAU: '9.583 AU',
      equatorialRadiusKm: 60268,
      orbitalPeriodDays: 10759.22,
      rotationPeriodHours: 10.656,
      axialTiltDeg: 26.73,
      surfaceGravityMs2: 10.44,
      meanTemperatureC: -140,
      confirmedMoons: 146,
      source: 'NASA Planetary Fact Sheet / JPL',
    },
    visualization: {
      orbitRadiusScene: 38.5,
      radiusScene: 1.82,
      orbitalSpeedRad: 0.095,
      rotationSpeedRad: 1.48,
      initialAngleRad: 2.55,
      primaryColor: '#e2cb98',
      secondaryColor: '#b39562',
      accentColor: '#f3e5c2',
      atmosphereColor: '#e8d4a2',
      hasRings: true,
      ringInnerMultiplier: 1.35,
      ringOuterMultiplier: 2.45,
      artisticNote:
        'Inclined A, B, and C ring bands with Cassini Division gap rendered via procedural radial transparency map.',
    },
  },
  {
    id: 'uranus',
    name: 'Uranus',
    classification: 'Ice Giant',
    summary:
      'Methane-rich ice giant rolling on its side with an extreme 97.77-degree axial tilt and faint vertical rings.',
    scientificData: {
      meanDistanceAU: '19.191 AU',
      equatorialRadiusKm: 25559,
      orbitalPeriodDays: 30688.5,
      rotationPeriodHours: -17.24,
      axialTiltDeg: 97.77,
      surfaceGravityMs2: 8.69,
      meanTemperatureC: -195,
      confirmedMoons: 28,
      source: 'NASA Planetary Fact Sheet / JPL Horizons',
    },
    visualization: {
      orbitRadiusScene: 47.0,
      radiusScene: 1.28,
      orbitalSpeedRad: 0.062,
      rotationSpeedRad: -1.05,
      initialAngleRad: 5.1,
      primaryColor: '#78d8e6',
      secondaryColor: '#489fb0',
      accentColor: '#b4eff7',
      atmosphereColor: '#8ee8f5',
      hasRings: true,
      ringInnerMultiplier: 1.4,
      ringOuterMultiplier: 1.75,
      artisticNote:
        '97.77° axial tilt and subtle epsilon ring faithfully oriented; methane haze color derived from Voyager 2 spectroscopy.',
    },
  },
  {
    id: 'neptune',
    name: 'Neptune',
    classification: 'Ice Giant',
    summary:
      'The outermost major planet, whipped by supersonic winds up to 2,100 km/h across a deep cobalt atmosphere.',
    scientificData: {
      meanDistanceAU: '30.07 AU',
      equatorialRadiusKm: 24764,
      orbitalPeriodDays: 60195,
      rotationPeriodHours: 16.11,
      axialTiltDeg: 28.32,
      surfaceGravityMs2: 11.15,
      meanTemperatureC: -200,
      confirmedMoons: 16,
      source: 'NASA Planetary Fact Sheet / JPL Horizons',
    },
    visualization: {
      orbitRadiusScene: 54.8,
      radiusScene: 1.24,
      orbitalSpeedRad: 0.045,
      rotationSpeedRad: 1.12,
      initialAngleRad: 3.95,
      primaryColor: '#3665f5',
      secondaryColor: '#1b3596',
      accentColor: '#88b2ff',
      atmosphereColor: '#4c82ff',
      artisticNote:
        'Orbital distance compressed logarithmically; 30 AU is ~30x Earth distance in reality.',
    },
  },
];

export const ALL_SOLAR_BODIES: CelestialBodyData[] = [SUN_DATA, ...PLANETS_DATA];
