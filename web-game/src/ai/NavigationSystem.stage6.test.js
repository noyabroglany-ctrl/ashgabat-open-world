import test from 'node:test';
import assert from 'node:assert/strict';
import { NavigationSystem } from './NavigationSystem.js';

test('pedestrians wait for a green crossing signal before entering a crossing', () => {
  const navigation = new NavigationSystem({ collides: () => false });
  const result = navigation.getSafeStep({ x: 0, z: 0 }, { x: 1, z: 1 }, { isPedestrianGreen: () => false });
  assert.equal(result.waiting, true);
  assert.equal(result.position, null);
});

test('pedestrians take a safe side step around building obstacles', () => {
  const navigation = new NavigationSystem({ collides: (point) => point.x > 20.8 && point.x < 21.2 && point.z > 19.8 && point.z < 20.2 });
  const result = navigation.getSafeStep({ x: 20, z: 20 }, { x: 21, z: 20 }, { isPedestrianGreen: () => true });
  assert.equal(result.blocked, false);
  assert.ok(result.position);
  assert.equal(navigation.isBuildingBlocked(result.position, 0.42), false);
});
