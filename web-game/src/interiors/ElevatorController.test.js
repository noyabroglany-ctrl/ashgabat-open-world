import test from 'node:test';
import assert from 'node:assert/strict';
import { ElevatorController } from './ElevatorController.js';

test('elevator closes doors, travels to selected floor, then opens', () => {
  const lift = new ElevatorController({ floorCount: 4, floorHeight: 3.4, speed: 3, doorDuration: 0.5 });
  assert.equal(lift.currentFloor, 0);
  assert.equal(lift.doorAmount, 1);
  assert.equal(lift.requestFloor(2), true);
  assert.equal(lift.phase, 'closing');
  lift.update(0.5);
  assert.equal(lift.phase, 'moving');
  assert.equal(lift.doorAmount, 0);
  lift.update(2.3);
  assert.equal(lift.currentFloor, 2);
  assert.equal(lift.phase, 'opening');
  const result = lift.update(0.5);
  assert.deepEqual(result, { arrivedFloor: 2 });
  assert.equal(lift.phase, 'idle');
  assert.equal(lift.doorAmount, 1);
});

test('elevator rejects invalid, same-floor and overlapping requests', () => {
  const lift = new ElevatorController({ floorCount: 3 });
  assert.equal(lift.requestFloor(-1), false);
  assert.equal(lift.requestFloor(3), false);
  assert.equal(lift.requestFloor(0), false);
  assert.equal(lift.requestFloor(2), true);
  assert.equal(lift.requestFloor(1), false);
});
