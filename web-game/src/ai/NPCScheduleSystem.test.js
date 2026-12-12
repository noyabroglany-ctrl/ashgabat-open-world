import test from 'node:test';
import assert from 'node:assert/strict';
import { NPCScheduleSystem } from './NPCScheduleSystem.js';

test('daily routines respond to game time including accelerated day-night clock values', () => {
  const schedules = new NPCScheduleSystem();
  assert.equal(schedules.resolve('officeWorker', 9).state, 'working');
  assert.equal(schedules.resolve('officeWorker', 18).state, 'walking');
  assert.equal(schedules.resolve('officeWorker', 23).state, 'goingHome');
  assert.equal(schedules.resolve('securityStaff', 2).state, 'working');
  assert.equal(schedules.resolve('parkVisitor', 14).state, 'sitting');
});
