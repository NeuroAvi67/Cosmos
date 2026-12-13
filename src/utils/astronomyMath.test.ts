import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampSimulationSpeed,
  computeOrbitalPosition,
  computePlanetCameraView,
  filterCatalog,
  getQualityBudget,
  seededRandom,
} from './astronomyMath';
import { SEARCH_CATALOG } from '../data/catalog';

test('computeOrbitalPosition returns origin for Sun and circular orbit for planets', () => {
  assert.deepEqual(computeOrbitalPosition(0, 1.2, 0.5, 10), [0, 0, 0]);

  const [x0, y0, z0] = computeOrbitalPosition(10, 0, 1, 0);
  assert.ok(Math.abs(x0 - 10) < 1e-6);
  assert.equal(y0, 0);
  assert.ok(Math.abs(z0) < 1e-6);

  const [xHalfPi, , zHalfPi] = computeOrbitalPosition(10, 0, 1, Math.PI / 2);
  assert.ok(Math.abs(xHalfPi) < 1e-6);
  assert.ok(Math.abs(zHalfPi - 10) < 1e-6);
});

test('computePlanetCameraView keeps safe distance above orbital plane', () => {
  const view = computePlanetCameraView([16.5, 0, 0], 0.96);
  assert.deepEqual(view.target, [16.5, 0, 0]);
  const dist = Math.hypot(
    view.position[0] - view.target[0],
    view.position[1] - view.target[1],
    view.position[2] - view.target[2]
  );
  assert.ok(dist > 3.5);
  assert.ok(view.position[1] > 1.0);
});

test('getQualityBudget adapts particle density for mobile and software WebGL', () => {
  const desktopHigh = getQualityBudget('high', false, false);
  const mobileHigh = getQualityBudget('high', true, false);
  const softwareHigh = getQualityBudget('high', false, true);

  assert.ok(desktopHigh.starCount > mobileHigh.starCount);
  assert.equal(desktopHigh.enableBloom, true);
  assert.equal(softwareHigh.enableBloom, false);
  assert.equal(softwareHigh.dprMax, 1);
});

test('filterCatalog matches planets, nebulae, and black holes deterministically', () => {
  const saturnMatches = filterCatalog(SEARCH_CATALOG, 'saturn');
  assert.equal(saturnMatches.length, 1);
  assert.equal(saturnMatches[0].bodyId, 'saturn');

  const nebulaMatches = filterCatalog(SEARCH_CATALOG, 'orion');
  assert.ok(nebulaMatches.some((item) => item.destination === 'nebulae'));

  const emptyQuery = filterCatalog(SEARCH_CATALOG, '   ');
  assert.equal(emptyQuery.length, SEARCH_CATALOG.length);
});

test('clampSimulationSpeed enforces bounds and seededRandom is deterministic', () => {
  assert.equal(clampSimulationSpeed(10), 4);
  assert.equal(clampSimulationSpeed(-2), 0.1);
  assert.equal(clampSimulationSpeed(Number.NaN), 1);

  const a = seededRandom(42);
  const b = seededRandom(42);
  assert.equal(a(), b());
  assert.equal(a(), b());
});
