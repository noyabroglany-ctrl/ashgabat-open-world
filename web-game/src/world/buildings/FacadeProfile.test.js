import test from 'node:test';
import assert from 'node:assert/strict';
import { createFacadeProfile } from './FacadeProfile.js';

test('facade profile provides repeatable window bays, floor bands and balcony placements', () => {
  const profile = createFacadeProfile({ width: 24, depth: 20, floors: 6, type: 'residential', style: 3 });
  assert.ok(profile.frontBays.length >= 6);
  assert.equal(profile.floorBands.length, 5);
  assert.ok(profile.balconies.length > 0);
  assert.deepEqual(profile, createFacadeProfile({ width: 24, depth: 20, floors: 6, type: 'residential', style: 3 }));
});

test('facade profile keeps commercial frontage free of residential balconies', () => {
  const profile = createFacadeProfile({ width: 25, depth: 22, floors: 4, type: 'shop', style: 2 });
  assert.equal(profile.balconies.length, 0);
  assert.ok(profile.frontBays.every(bay => bay.width > 0 && bay.height > 0));
});
