import type { CosmicRegionData } from '../data/destinationsData';
import { BlackHole } from '../systems/BlackHole';
import { StarField } from '../systems/StarField';
import type { QualityBudget } from '../utils/astronomyMath';

interface BlackHoleSceneProps {
  preset: CosmicRegionData;
  budget: QualityBudget;
  speedMultiplier: number;
  paused: boolean;
  reducedMotion: boolean;
}

export function BlackHoleScene({
  preset,
  budget,
  speedMultiplier,
  paused,
  reducedMotion,
}: BlackHoleSceneProps) {
  return (
    <group>
      <StarField
        count={budget.starCount}
        radius={170}
        speedMultiplier={paused ? 0 : speedMultiplier * 0.25}
        reducedMotion={reducedMotion}
        seed={808}
      />
      <BlackHole
        palette={preset.palette}
        speedMultiplier={paused ? 0 : speedMultiplier}
        reducedMotion={reducedMotion}
        particleCount={Math.round(budget.starCount * 0.38)}
      />
    </group>
  );
}
