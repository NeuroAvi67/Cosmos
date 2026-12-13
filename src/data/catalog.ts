import { ALL_SOLAR_BODIES, type DestinationId } from './solarSystemData';
import {
  BLACK_HOLE_PRESETS,
  DEEP_SPACE_PRESETS,
  GALAXY_PRESETS,
  NEBULA_PRESETS,
} from './destinationsData';

export interface SearchCatalogItem {
  id: string;
  name: string;
  category: string;
  destination: DestinationId;
  presetId?: string;
  bodyId?: string;
  keywords: string[];
  description: string;
}

export const DESTINATION_NAV_ITEMS: {
  id: DestinationId;
  label: string;
  shortDesc: string;
}[] = [
  { id: 'home', label: 'Home', shortDesc: 'Cinematic starfield & nebula opening' },
  { id: 'solar-system', label: 'Solar System', shortDesc: 'The Sun and all eight planets' },
  { id: 'nebulae', label: 'Nebulae', shortDesc: 'Procedural emission & planetary clouds' },
  { id: 'black-holes', label: 'Black Holes', shortDesc: 'Relativistic accretion & lensing' },
  { id: 'galaxies', label: 'Galaxies', shortDesc: 'Spiral, elliptical & irregular worlds' },
  { id: 'deep-space', label: 'Deep Space', shortDesc: 'Clusters, supernovae, exoplanets & web' },
  { id: 'about', label: 'About', shortDesc: 'Scientific sources & visualization notes' },
];

export const SEARCH_CATALOG: SearchCatalogItem[] = [
  ...ALL_SOLAR_BODIES.map((body) => ({
    id: `solar-${body.id}`,
    name: body.name,
    category: 'Solar System',
    destination: 'solar-system' as DestinationId,
    bodyId: body.id,
    keywords: [body.name.toLowerCase(), body.classification.toLowerCase(), 'planet', 'orbit', 'solar'],
    description: body.summary,
  })),
  ...NEBULA_PRESETS.map((item) => ({
    id: `nebula-${item.id}`,
    name: item.name,
    category: 'Nebulae',
    destination: 'nebulae' as DestinationId,
    presetId: item.id,
    keywords: [item.name.toLowerCase(), item.subtitle.toLowerCase(), 'nebula', 'gas', 'cloud'],
    description: item.summary,
  })),
  ...BLACK_HOLE_PRESETS.map((item) => ({
    id: `bh-${item.id}`,
    name: item.name,
    category: 'Black Holes',
    destination: 'black-holes' as DestinationId,
    presetId: item.id,
    keywords: [item.name.toLowerCase(), 'black hole', 'singularity', 'accretion', 'lensing'],
    description: item.summary,
  })),
  ...GALAXY_PRESETS.map((item) => ({
    id: `gal-${item.id}`,
    name: item.name,
    category: 'Galaxies',
    destination: 'galaxies' as DestinationId,
    presetId: item.id,
    keywords: [item.name.toLowerCase(), item.subtitle.toLowerCase(), 'galaxy', 'stars'],
    description: item.summary,
  })),
  ...DEEP_SPACE_PRESETS.map((item) => ({
    id: `ds-${item.id}`,
    name: item.name,
    category: 'Deep Space',
    destination: 'deep-space' as DestinationId,
    presetId: item.id,
    keywords: [item.name.toLowerCase(), item.subtitle.toLowerCase(), 'deep space', 'cosmos'],
    description: item.summary,
  })),
];
