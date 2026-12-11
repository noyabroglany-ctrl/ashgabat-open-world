import test from 'node:test';
import assert from 'node:assert/strict';
import { UiUpdateScheduler } from './UiUpdateScheduler.js';

test('does not run UI work before the configured interval', () => {
  const scheduler = new UiUpdateScheduler(0.1);
  assert.equal(scheduler.update(0.04), false);
  assert.equal(scheduler.update(0.04), false);
  assert.equal(scheduler.update(0.019), false);
  assert.equal(scheduler.update(0.001), true);
});

test('runs once after a long frame without a catch-up burst', () => {
  const scheduler = new UiUpdateScheduler(0.1);
  assert.equal(scheduler.update(0.5), true);
  assert.equal(scheduler.update(0.01), false);
});

test('ignores invalid and non-positive frame deltas', () => {
  const scheduler = new UiUpdateScheduler(0.1);
  assert.equal(scheduler.update(0), false);
  assert.equal(scheduler.update(-1), false);
  assert.equal(scheduler.update(Number.NaN), false);
  assert.equal(scheduler.update(0.1), true);
});

test('reset clears accumulated time', () => {
  const scheduler = new UiUpdateScheduler(0.1);
  scheduler.update(0.08);
  scheduler.reset();
  assert.equal(scheduler.update(0.03), false);
});
