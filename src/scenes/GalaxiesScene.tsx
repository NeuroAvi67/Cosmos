import type { CosmicRegionData } from '../data/destinationsData';
import { Galaxy, type GalaxyMorphology } from '../systems/Galaxy';
import { StarField } from '../systems/StarField';
import type { QualityBudget } from '../utils/astronomyMath';

interface GalaxiesSceneProps {
  preset: CosmicRegionData;
  budget: QualityBudget;
  speedMultiplier: number;
  paused: boolean;
  reducedMotion: boolean;
}

export function GalaxiesScene({
  preset,
  budget,
  speedMultiplier,
  paused,
  reducedMotion,
}: GalaxiesSceneProps) {
  const morphology: GalaxyMorphology =
    preset.id === 'elliptical-galaxy'
      ? 'elliptical'
      : preset.id === 'irregular-galaxy'
        ? 'irregular'
        : 'spiral';

  return (
    <group>
      <StarField
        count={Math.round(budget.starCount * 0.55)}
        radius={180}
        speedMultiplier={paused ? 0 : speedMultiplier * 0.15}
        reducedMotion={reducedMotion}
        seed={919}
      />
      <Galaxy
        morphology={morphology}
        count={budget.galaxyParticleCount}
        radius={12.5}
        colors={preset.palette}
        speedMultiplier={paused ? 0 : speedMultiplier}
        reducedMotion={reducedMotion}
        seed={777}
      />
    </group>
  );
}
