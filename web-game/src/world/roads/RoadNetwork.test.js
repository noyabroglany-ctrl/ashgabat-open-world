import test from 'node:test';
import assert from 'node:assert/strict';
import { createRoadNetworkLayout, validateRoadNetworkLayout, ROAD_WIDTH, SIDEWALK_WIDTH } from './RoadNetwork.js';

test('road network retains the five-by-five city corridor grid', () => {
  const layout = createRoadNetworkLayout();
  assert.deepEqual(layout.centers, [-200, -100, 0, 100, 200]);
  assert.equal(layout.centers.length ** 2, 25);
  assert.equal(layout.roadWidth, ROAD_WIDTH);
  assert.equal(layout.sidewalkWidth, SIDEWALK_WIDTH);
});

test('four-way intersections have four corner pads and four zebra approaches', () => {
  const layout = createRoadNetworkLayout();
  assert.equal(layout.corners.length, 25 * 4);
  assert.equal(layout.crosswalks.length, 25 * 4);
  assert.equal(layout.stopLines.length, layout.crosswalks.length);
});

test('sidewalk segments terminate before intersection envelopes', () => {
  const layout = createRoadNetworkLayout();
  const exclusion = ROAD_WIDTH / 2 + SIDEWALK_WIDTH;
  for (const segment of layout.sidewalks) {
    assert.ok(segment.end > segment.start);
    for (const center of layout.centers) {
      assert.ok(segment.end <= center - exclusion + 1e-8 || segment.start >= center + exclusion - 1e-8,
        'sidewalk segment must not cross an intersection exclusion');
    }
  }
});

test('road network layout validation reports no structural errors', () => {
  const result = validateRoadNetworkLayout();
  assert.equal(result.valid, true, result.errors.join('; '));
});
