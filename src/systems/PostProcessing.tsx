import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

interface PostProcessingProps {
  enabled: boolean;
  bloomStrength?: number;
  bloomRadius?: number;
  bloomThreshold?: number;
}

export function PostProcessing({
  enabled,
  bloomStrength = 0.72,
  bloomRadius = 0.55,
  bloomThreshold = 0.62,
}: PostProcessingProps) {
  const { gl, scene, camera, size } = useThree();

  const composerBundle = useMemo(() => {
    if (!enabled) return null;
    const composer = new EffectComposer(gl);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, size.width), Math.max(1, size.height)),
      bloomStrength,
      bloomRadius,
      bloomThreshold
    );
    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    return { composer, renderPass, bloomPass };
  }, [enabled, gl, scene, camera]);

  useEffect(() => {
    if (!composerBundle) return;
    composerBundle.bloomPass.strength = bloomStrength;
    composerBundle.bloomPass.radius = bloomRadius;
    composerBundle.bloomPass.threshold = bloomThreshold;
  }, [composerBundle, bloomStrength, bloomRadius, bloomThreshold]);

  useEffect(() => {
    if (!composerBundle) return;
    const w = Math.max(1, size.width);
    const h = Math.max(1, size.height);
    composerBundle.composer.setSize(w, h);
    composerBundle.bloomPass.resolution.set(w, h);
  }, [composerBundle, size.width, size.height]);

  useEffect(() => {
    return () => {
      composerBundle?.composer.dispose();
    };
  }, [composerBundle]);

  useFrame(() => {
    if (composerBundle) {
      composerBundle.composer.render();
    }
  }, 1);

  return null;
}
