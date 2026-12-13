import * as THREE from 'three';
import { seededRandom } from './astronomyMath';

function hash2D(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy, seed);
  const b = hash2D(ix + 1, iy, seed);
  const c = hash2D(ix, iy + 1, seed);
  const d = hash2D(ix + 1, iy + 1, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2D(x: number, y: number, seed: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise2D(x * freq, y * freq, seed + i * 19);
    freq *= 2.02;
    amp *= 0.5;
  }
  return value;
}

export interface PlanetTextureBundle {
  albedoMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  cloudMap?: THREE.CanvasTexture;
  ringMap?: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralPlanetTextures(
  planetId: string,
  primaryHex: string,
  secondaryHex: string,
  accentHex: string,
  options: { hasClouds?: boolean; hasRings?: boolean; maxAnisotropy?: number } = {}
): PlanetTextureBundle {
  const width = 512;
  const height = 256;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const aCtx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  const cPrimary = new THREE.Color(primaryHex);
  const cSecondary = new THREE.Color(secondaryHex);
  const cAccent = new THREE.Color(accentHex);

  const aImg = aCtx.createImageData(width, height);
  const bImg = bCtx.createImageData(width, height);

  const seed = planetId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 13);
  const isGasGiant = planetId === 'jupiter' || planetId === 'saturn' || planetId === 'uranus' || planetId === 'neptune';
  const isEarth = planetId === 'earth';
  const isMars = planetId === 'mars';
  const isMercury = planetId === 'mercury';

  const workColor = new THREE.Color();

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const lat = (v - 0.5) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const polarFactor = Math.abs(v - 0.5) * 2;

    for (let x = 0; x < width; x++) {
      const u = x / width;
      // Seamless spherical projection eliminates polar pinching
      const angle = u * Math.PI * 2;
      const sx = cosLat * Math.cos(angle);
      const sz = cosLat * Math.sin(angle);
      const sy = sinLat;
      const nx = sx * 2.2 + 3.0;
      const nz = sz * 2.2 + 3.0;
      const ny = sy * 2.2 + 3.0;

      let h = fbm2D(nx + ny * 0.35, nz + ny * 0.85, seed, 4);

      if (isGasGiant) {
        const bandFreq = planetId === 'jupiter' ? 18 : planetId === 'saturn' ? 14 : 8;
        const turbulence = fbm2D(nx * 2.2, ny * 2.2, seed + 5, 3) * 0.22;
        const band = 0.5 + 0.5 * Math.sin((v + turbulence) * Math.PI * bandFreq);
        h = band * 0.72 + h * 0.28;
        workColor.copy(cSecondary).lerp(cPrimary, h);

        // Jupiter Great Red Spot approximation
        if (planetId === 'jupiter') {
          const dx = (u - 0.36) * 2.2;
          const dy = (v - 0.62) * 5.0;
          const spotDist = Math.hypot(dx, dy);
          if (spotDist < 0.22) {
            const spotMix = Math.pow(1 - spotDist / 0.22, 1.5);
            workColor.lerp(cAccent, spotMix * 0.85);
          }
        }
      } else if (isEarth) {
        const continent = fbm2D(nx * 1.15, nz * 1.15 + ny * 0.75, seed + 9, 5);
        if (polarFactor > 0.84 - continent * 0.08) {
          workColor.copy(cAccent); // polar ice caps
          h = 0.85;
        } else if (continent > 0.51) {
          const elev = Math.min(1, (continent - 0.51) * 3.0);
          workColor.copy(cSecondary).lerp(new THREE.Color('#8f7d58'), elev * 0.65);
          h = 0.55 + elev * 0.45;
        } else {
          const depth = continent / 0.51;
          workColor.copy(new THREE.Color('#0c2d6b')).lerp(cPrimary, depth);
          h = 0.15;
        }
      } else if (isMars) {
        if (polarFactor > 0.89 - h * 0.05) {
          workColor.copy(cAccent);
          h = 0.85;
        } else {
          workColor.copy(cSecondary).lerp(cPrimary, h);
        }
      } else if (isMercury) {
        const craters = Math.abs(fbm2D(nx * 3.5, nz * 3.5 + ny * 2.5, seed + 41, 3) - 0.5) * 2;
        h = h * 0.6 + craters * 0.4;
        workColor.copy(cSecondary).lerp(cPrimary, h).lerp(cAccent, Math.max(0, craters - 0.65));
      } else {
        // Venus banded clouds
        const swirl = fbm2D(nx * 1.5, ny * 2.0 + Math.sin(angle) * 0.4, seed + 3, 4);
        const band = 0.5 + 0.5 * Math.sin((v + swirl * 0.25) * Math.PI * 10);
        h = swirl * 0.55 + band * 0.45;
        workColor.copy(cSecondary).lerp(cPrimary, h).lerp(cAccent, Math.max(0, h - 0.7));
      }

      // Subtle latitude shading
      const latShade = 0.92 + 0.08 * Math.cos(lat);
      const idx = (y * width + x) * 4;
      aImg.data[idx] = Math.round(Math.min(255, workColor.r * 255 * latShade));
      aImg.data[idx + 1] = Math.round(Math.min(255, workColor.g * 255 * latShade));
      aImg.data[idx + 2] = Math.round(Math.min(255, workColor.b * 255 * latShade));
      aImg.data[idx + 3] = 255;

      const bVal = Math.round(Math.min(255, Math.max(0, h * 255)));
      bImg.data[idx] = bVal;
      bImg.data[idx + 1] = bVal;
      bImg.data[idx + 2] = bVal;
      bImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.ClampToEdgeWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  if (options.maxAnisotropy) {
    albedoMap.anisotropy = options.maxAnisotropy;
    bumpMap.anisotropy = options.maxAnisotropy;
  }

  let cloudMap: THREE.CanvasTexture | undefined;
  if (options.hasClouds) {
    const cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = width;
    cloudCanvas.height = height;
    const cCtx = cloudCanvas.getContext('2d')!;
    const cImg = cCtx.createImageData(width, height);
    for (let y = 0; y < height; y++) {
      const v = y / height;
      for (let x = 0; x < width; x++) {
        const u = x / width;
        const angle = u * Math.PI * 2;
        const cNoise = fbm2D(Math.cos(angle) * 2.5 + 8, Math.sin(angle) * 2.5 + v * 5.0, seed + 101, 4);
        const alpha = cNoise > 0.5 ? Math.min(230, Math.round((cNoise - 0.5) * 460)) : 0;
        const idx = (y * width + x) * 4;
        cImg.data[idx] = 245;
        cImg.data[idx + 1] = 250;
        cImg.data[idx + 2] = 255;
        cImg.data[idx + 3] = alpha;
      }
    }
    cCtx.putImageData(cImg, 0, 0);
    cloudMap = new THREE.CanvasTexture(cloudCanvas);
    cloudMap.colorSpace = THREE.SRGBColorSpace;
    cloudMap.wrapS = THREE.RepeatWrapping;
    cloudMap.wrapT = THREE.ClampToEdgeWrapping;
  }

  let ringMap: THREE.CanvasTexture | undefined;
  if (options.hasRings) {
    const ringCanvas = document.createElement('canvas');
    ringCanvas.width = 512;
    ringCanvas.height = 32;
    const rCtx = ringCanvas.getContext('2d')!;
    const rand = seededRandom(seed + 77);
    for (let x = 0; x < 512; x++) {
      const t = x / 512;
      let alpha = Math.sin(t * Math.PI) * 0.85;
      // Cassini Division gap for Saturn
      if (planetId === 'saturn' && t > 0.62 && t < 0.69) {
        alpha *= 0.08;
      }
      if (planetId === 'uranus') {
        alpha = t > 0.35 && t < 0.85 ? 0.32 * (0.6 + 0.4 * Math.sin(t * 90)) : 0.04;
      } else {
        alpha *= 0.55 + 0.45 * Math.sin(t * 75 + rand() * 0.4);
      }
      const tone = planetId === 'saturn'
        ? `rgba(${225 + Math.round(t * 20)}, ${202 + Math.round(t * 15)}, ${158 + Math.round(t * 20)}, ${alpha.toFixed(3)})`
        : `rgba(148, 224, 240, ${alpha.toFixed(3)})`;
      rCtx.fillStyle = tone;
      rCtx.fillRect(x, 0, 1, 32);
    }
    ringMap = new THREE.CanvasTexture(ringCanvas);
    ringMap.colorSpace = THREE.SRGBColorSpace;
  }

  return {
    albedoMap,
    bumpMap,
    cloudMap,
    ringMap,
    dispose: () => {
      albedoMap.dispose();
      bumpMap.dispose();
      cloudMap?.dispose();
      ringMap?.dispose();
    },
  };
}
