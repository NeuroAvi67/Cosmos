import type { DestinationId } from './solarSystemData';

export interface CosmicRegionData {
  id: string;
  destination: Exclude<DestinationId, 'home' | 'about'>;
  name: string;
  subtitle: string;
  classification: string;
  summary: string;
  scientificFacts: { label: string; value: string }[];
  sourceCitation: string;
  artisticLabel: string;
  palette: [string, string, string];
  cameraTarget: [number, number, number];
  cameraPosition: [number, number, number];
}

export const NEBULA_PRESETS: CosmicRegionData[] = [
  {
    id: 'orion-emission',
    destination: 'nebulae',
    name: 'Orion Molecular Cloud (M42)',
    subtitle: 'Diffuse Emission Nebula',
    classification: 'H II Star-Forming Region',
    summary:
      'Ionized hydrogen and doubly ionized oxygen sculpted by ultraviolet radiation from the young Trapezium OB star cluster.',
    scientificFacts: [
      { label: 'Distance from Earth', value: '1,344 ± 20 ly' },
      { label: 'Physical Diameter', value: '~24 ly' },
      { label: 'Dominant Ionization', value: 'H-alpha (656.3 nm), [O III]' },
      { label: 'Age Estimate', value: '~3 million years' },
    ],
    sourceCitation: 'ESA Gaia DR3 & Hubble Space Telescope Archive',
    artisticLabel:
      'Artistic volumetric simulation: multi-layered 3D simplex fBM GLSL shaders and emissive dust filaments approximate optical narrowband emission.',
    palette: ['#38bdf8', '#8b5cf6', '#f43f5e'],
    cameraTarget: [0, 0, 0],
    cameraPosition: [0, 3.2, 16.5],
  },
  {
    id: 'pillars-molecular',
    destination: 'nebulae',
    name: 'Eagle Pillars (M16)',
    subtitle: 'Photoevaporating Dust Columns',
    classification: 'Molecular Cloud Complex',
    summary:
      'Dense trunks of cold molecular hydrogen and cosmic dust shielding nascent protostars from nearby stellar winds.',
    scientificFacts: [
      { label: 'Distance from Earth', value: '5,700 ly' },
      { label: 'Tallest Pillar Height', value: '~4–5 ly' },
      { label: 'Constellation', value: 'Serpens' },
      { label: 'Gas Temperature', value: '10–100 K (core)' },
    ],
    sourceCitation: 'NASA/ESA JWST & Chandra X-ray Observatory',
    artisticLabel:
      'Artistic volumetric simulation: golden dust-scattering bands combined with cold ionized cyan/indigo shear fields.',
    palette: ['#eab308', '#38bdf8', '#6366f1'],
    cameraTarget: [0, 0, 0],
    cameraPosition: [4.5, 2.5, 15.5],
  },
  {
    id: 'ring-planetary',
    destination: 'nebulae',
    name: 'Helix Planetary Shell (NGC 7293)',
    subtitle: 'Expelled Stellar Envelope',
    classification: 'Planetary Nebula',
    summary:
      'Glowing shell of ionized gas shed by an intermediate-mass star transitioning toward a hot white dwarf.',
    scientificFacts: [
      { label: 'Distance from Earth', value: '655 ly' },
      { label: 'Expansion Velocity', value: '31 km/s' },
      { label: 'Central Star Temp', value: '~120,000 K' },
      { label: 'Outer Radius', value: '2.87 ly' },
    ],
    sourceCitation: 'ESA Gaia Parallax & ESO Very Large Telescope',
    artisticLabel:
      'Artistic shell approximation: concentric particle drift and layered plasma curtains calibrated to O III / N II spectral palettes.',
    palette: ['#22d3ee', '#a855f7', '#fb923c'],
    cameraTarget: [0, 0, 0],
    cameraPosition: [-3.5, 4.2, 15.8],
  },
];

export const BLACK_HOLE_PRESETS: CosmicRegionData[] = [
  {
    id: 'm87-star',
    destination: 'black-holes',
    name: 'Relativistic Singularity (M87*-Inspired)',
    subtitle: 'Supermassive Kerr Black Hole',
    classification: 'Accreting Supermassive Black Hole',
    summary:
      'Spacetime region bounded by an event horizon where escape velocity exceeds c, surrounded by magnetized plasma orbiting at relativistic speeds.',
    scientificFacts: [
      { label: 'M87* Mass', value: '6.5 × 10⁹ M☉' },
      { label: 'Schwarzschild Radius', value: '~1.9 × 10¹⁰ km' },
      { label: 'Photon Ring Shadow', value: '42 microarcseconds' },
      { label: 'Relativistic Jet', value: '~5,000 ly collimated plasma' },
    ],
    sourceCitation: 'Event Horizon Telescope Collaboration (2019–2024)',
    artisticLabel:
      'Distortion-inspired visualization: custom GLSL accretion shader models relativistic Doppler beaming (brighter approaching side) and an Einstein-ring gravitational lensing halo rather than full ray-traced Kerr geodesics.',
    palette: ['#f59e0b', '#38bdf8', '#8b5cf6'],
    cameraTarget: [0, 0, 0],
    cameraPosition: [0, 3.6, 14.5],
  },
  {
    id: 'sgr-a-star',
    destination: 'black-holes',
    name: 'Sagittarius A* (Galactic Core)',
    subtitle: 'Milky Way Central Black Hole',
    classification: 'Low-Luminosity Supermassive Black Hole',
    summary:
      'Compact radio source at the dynamical center of the Milky Way, orbited by S-cluster stars reaching several percent of light speed at periapsis.',
    scientificFacts: [
      { label: 'Mass', value: '4.15 × 10⁶ M☉' },
      { label: 'Distance from Earth', value: '26,670 ly (8.18 kpc)' },
      { label: 'Event Horizon Radius', value: '~12.3 million km' },
      { label: 'S2 Star Periapsis Speed', value: '~7,650 km/s (2.55% c)' },
    ],
    sourceCitation: 'EHT Collaboration & GRAVITY / VLTI (Nobel 2020)',
    artisticLabel:
      'Artistic approximation: flaring synchrotron accretion disk and relativistic particle trajectories illustrate tidal shear around the photon sphere.',
    palette: ['#fb923c', '#eab308', '#60a5fa'],
    cameraTarget: [0, 0, 0],
    cameraPosition: [3.2, 2.8, 13.8],
  },
];

export const GALAXY_PRESETS: CosmicRegionData[] = [
  {
    id: 'spiral-galaxy',
    destination: 'galaxies',
    name: 'Grand-Design Spiral (M51 / Milky Way Class)',
    subtitle: 'Logarithmic Spiral Density Waves',
    classification: 'SA(s)bc Spiral Galaxy',
    summary:
      'Rotating stellar disk shaped by spiral density waves where gas compression sparks luminous blue OB associations along trailing arms.',
    scientificFacts: [
      { label: 'Milky Way Diameter', value: '~105,700 ly' },
      { label: 'Estimated Stars', value: '100–400 billion' },
      { label: 'Solar Orbital Period', value: '~225–250 Myr (Galactic Year)' },
      { label: 'Central Bar / Bulge', value: 'Old K/M-type population' },
    ],
    sourceCitation: 'ESA Gaia DR3 & Sloan Digital Sky Survey',
    artisticLabel:
      'Procedural N-body-inspired point cloud: logarithmic spiral arm distribution blends warm Pop II core stars with young blue Pop I spiral arms.',
    palette: ['#fde047', '#38bdf8', '#8b5cf6'],
    cameraTarget: [0, 0, 0],
    cameraPosition: [0, 10.5, 19.5],
  },
  {
    id: 'elliptical-galaxy',
    destination: 'galaxies',
    name: 'Giant Elliptical (M87 / E2 Class)',
    subtitle: 'Pressure-Supported Spheroid',
    classification: 'E0–E2 Giant Elliptical Galaxy',
    summary:
      'Triaxial stellar spheroid dominated by ancient red and golden giant stars on randomized 3D orbits with minimal cold interstellar dust.',
    scientificFacts: [
      { label: 'M87 Stellar Mass', value: '~2.4 × 10¹² M☉' },
      { label: 'Globular Clusters', value: '~12,000–15,000' },
      { label: 'Dominant Population', value: 'Metal-rich ancient stars (>10 Gyr)' },
      { label: 'Distance (Virgo Core)', value: '53.5 million ly' },
    ],
    sourceCitation: 'NASA/IPAC Extragalactic Database (NED)',
    artisticLabel:
      'Artistic Hernquist/de Vaucouleurs-inspired profile: triaxial isotropic velocity dispersion visualized with golden-amber stellar density falloff.',
    palette: ['#f59e0b', '#fbbf24', '#f8fafc'],
    cameraTarget: [0, 0, 0],
    cameraPosition: [4.5, 7.5, 18.0],
  },
  {
    id: 'irregular-galaxy',
    destination: 'galaxies',
    name: 'Irregular Starburst (LMC-Inspired)',
    subtitle: 'Tidally Disrupted Star-Forming Cloud',
    classification: 'Irr / SB(s)m Irregular Galaxy',
    summary:
      'Gravitational interactions warp symmetry into clumpy H II starburst knots, chaotic dust lanes, and asymmetric tidal tails.',
    scientificFacts: [
      { label: 'LMC Distance', value: '163,000 ly' },
      { label: 'Tarantula Nebula Span', value: '~1,000 ly' },
      { label: 'Estimated Stars', value: '~20–30 billion' },
      { label: 'Morphology', value: 'Asymmetric / Tidal-perturbed' },
    ],
    sourceCitation: 'ESA Gaia & Hubble Tarantula Treasury',
    artisticLabel:
      'Procedural multi-cluster starburst cloud: asymmetric knots of cyan-violet ionizing clusters embedded in an irregular stellar halo.',
    palette: ['#22d3ee', '#a855f7', '#f472b6'],
    cameraTarget: [0, 0, 0],
    cameraPosition: [-4.0, 6.8, 17.8],
  },
];

export const DEEP_SPACE_PRESETS: CosmicRegionData[] = [
  {
    id: 'globular-cluster',
    destination: 'deep-space',
    name: 'Globular Cluster (Omega Centauri Class)',
    subtitle: 'Gravitationally Bound Ancient Core',
    classification: 'Dense Halo Star Cluster',
    summary:
      'Tightly packed spherical swarm of millions of ancient stars bound by mutual gravity in the galactic halo.',
    scientificFacts: [
      { label: 'Omega Cen Stars', value: '~10 million stars' },
      { label: 'Core Diameter', value: '~150 ly' },
      { label: 'Age', value: '~11.5 billion years' },
      { label: 'Distance', value: '17,090 ly' },
    ],
    sourceCitation: 'ESA Gaia & Hubble Globular Cluster Survey',
    artisticLabel:
      'Artistic King-profile density distribution showing radial core concentration and blue straggler / red giant color variation.',
    palette: ['#fde68a', '#93c5fd', '#f8fafc'],
    cameraTarget: [0, 0, 0],
    cameraPosition: [0, 3.0, 14.5],
  },
  {
    id: 'supernova-remnant',
    destination: 'deep-space',
    name: 'Supernova Remnant (Crab / Vela Class)',
    subtitle: 'Expanding Shockwave & Pulsar Wind',
    classification: 'Core-Collapse Supernova Remnant',
    summary:
      'Supersonic ejecta shell slamming into the interstellar medium, powered from within by a rapidly spinning magnetized neutron star.',
    scientificFacts: [
      { label: 'Crab Pulsar Spin', value: '30.2 rotations/sec' },
      { label: 'Expansion Speed', value: '~1,500 km/s' },
      { label: 'Historic Event', value: 'SN 1054 CE (recorded globally)' },
      { label: 'Distance', value: '6,500 ly' },
    ],
    sourceCitation: 'NASA Chandra X-ray & IXPE Observatory',
    artisticLabel:
      'Shader-driven filamentary blast shell with central pulsar polar jets and synchrotron shockwave glow.',
    palette: ['#38bdf8', '#c084fc', '#fb7185'],
    cameraTarget: [0, 0, 0],
    cameraPosition: [2.2, 3.8, 15.0],
  },
  {
    id: 'exoplanet-system',
    destination: 'deep-space',
    name: 'TRAPPIST-1 Compact Exoplanet System',
    subtitle: 'Seven Temperate Worlds Around an M8V Dwarf',
    classification: 'Ultra-Cool Red Dwarf Planetary System',
    summary:
      'Seven Earth-sized planets locked in an orbital resonance chain around an ultra-cool red dwarf star 40 light-years away.',
    scientificFacts: [
      { label: 'Host Star Spectral Type', value: 'M8V Ultra-Cool Dwarf' },
      { label: 'Distance from Earth', value: '40.66 ly' },
      { label: 'Confirmed Worlds', value: '7 terrestrial planets (b–h)' },
      { label: 'Habitable Zone Worlds', value: 'TRAPPIST-1e, f, g' },
    ],
    sourceCitation: 'NASA Exoplanet Archive & JWST Cycle 1–2',
    artisticLabel:
      'Resonance-scaled orbital visualizer: star and seven planets scaled for screen legibility; real system fits inside Mercury’s orbit.',
    palette: ['#f97316', '#38bdf8', '#34d399'],
    cameraTarget: [0, 0, 0],
    cameraPosition: [0, 8.5, 16.5],
  },
  {
    id: 'cosmic-web',
    destination: 'deep-space',
    name: 'Cosmic Web & Large-Scale Filaments',
    subtitle: 'Dark Matter & Supercluster Network',
    classification: 'Cosmological Filamentary Structure',
    summary:
      'On scales exceeding 100 megaparsecs, galaxy superclusters trace immense intersecting filaments surrounding vast cosmic voids.',
    scientificFacts: [
      { label: 'Typical Void Span', value: '30–300 million ly' },
      { label: 'Dark Energy Share', value: '~68.3% of cosmic energy' },
      { label: 'Dark Matter Share', value: '~26.8% of cosmic energy' },
      { label: 'Baryonic Matter', value: '~4.9% of cosmic energy' },
    ],
    sourceCitation: 'Planck Collaboration & DESI / IllustrisTNG Surveys',
    artisticLabel:
      'Artistic cosmological network: glowing node superclusters linked by filamentary dark-matter-inspired light threads across cosmic voids.',
    palette: ['#6366f1', '#38bdf8', '#eab308'],
    cameraTarget: [0, 0, 0],
    cameraPosition: [3.5, 5.5, 17.5],
  },
];
