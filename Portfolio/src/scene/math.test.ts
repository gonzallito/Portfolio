import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCarouselCardTransform,
  computeRoadCheckpointState,
  computeSectionWeights,
  computeSpiralPhotoTransform,
  getFrontCarouselIndex,
} from './math';

test('computeSectionWeights transitions poses across all 6 sections', () => {
  const bounds = [
    { top: 0, height: 900 },
    { top: 900, height: 900 },
    { top: 1800, height: 900 },
    { top: 2700, height: 1800 },
    { top: 4500, height: 1400 },
    { top: 5900, height: 800 },
  ];

  assert.equal(computeSectionWeights(0, 900, bounds).pose, 'hero');
  assert.equal(computeSectionWeights(700, 900, bounds).pose, 'companion');
  assert.equal(computeSectionWeights(1600, 900, bounds).pose, 'seated');
  assert.equal(computeSectionWeights(2600, 900, bounds).pose, 'center-spiral');
  assert.equal(computeSectionWeights(4400, 900, bounds).pose, 'sliding');
  assert.equal(computeSectionWeights(5800, 900, bounds).pose, 'signpost');
});

test('computeCarouselCardTransform places front card at z=0 with scale 1 and tracks front index', () => {
  const total = 5;
  const frontCard = computeCarouselCardTransform(0, total, 0, 420);
  assert.equal(frontCard.isFront, true);
  assert.ok(Math.abs(frontCard.z) < 1e-6);
  assert.ok(Math.abs(frontCard.scale - 1) < 1e-6);
  assert.equal(getFrontCarouselIndex(total, 0), 0);

  const step = (Math.PI * 2) / total;
  assert.equal(getFrontCarouselIndex(total, -step), 1);
  assert.equal(getFrontCarouselIndex(total, step), 4);
});

test('computeSpiralPhotoTransform orbits around center radius without NaN', () => {
  const p0 = computeSpiralPhotoTransform(0, 7, 0, 0, 3.0, 4.0);
  const p3 = computeSpiralPhotoTransform(3, 7, Math.PI, 0.5, 3.0, 4.0);

  assert.ok(Math.hypot(p0.x, p0.z) - 3.0 < 1e-5);
  assert.ok(Math.hypot(p3.x, p3.z) - 3.0 < 1e-5);
  assert.ok(Number.isFinite(p3.y));
});

test('computeRoadCheckpointState illuminates sequential checkpoints and descends smoothly', () => {
  const start = computeRoadCheckpointState(0.08, 5);
  const mid = computeRoadCheckpointState(0.5, 5);
  const end = computeRoadCheckpointState(0.92, 5);

  assert.equal(start.activeIndex, 0);
  assert.equal(mid.activeIndex, 2);
  assert.equal(end.activeIndex, 4);
  assert.ok(start.figurePos.y > mid.figurePos.y);
  assert.ok(mid.figurePos.y > end.figurePos.y);
  assert.ok(start.figureTiltX > end.figureTiltX);
});
