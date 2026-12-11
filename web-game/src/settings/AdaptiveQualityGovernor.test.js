import test from 'node:test';
import assert from 'node:assert/strict';
import { AdaptiveQualityGovernor } from './AdaptiveQualityGovernor.js';

test('adaptive quality waits for sustained low FPS before lowering settings', () => {
  const governor = new AdaptiveQualityGovernor({ windowsBeforeDowngrade: 3 });
  assert.equal(governor.update(20, 'high'), null);
  assert.equal(governor.update(21, 'high'), null);
  assert.equal(governor.update(22, 'high'), 'medium');
});

test('healthy FPS resets the downgrade counter', () => {
  const governor = new AdaptiveQualityGovernor({ windowsBeforeDowngrade: 2 });
  governor.update(20, 'medium');
  assert.equal(governor.update(48, 'medium'), null);
  assert.equal(governor.update(20, 'medium'), null);
  assert.equal(governor.update(20, 'medium'), 'low');
});

test('low quality is never downgraded and invalid FPS is ignored', () => {
  const governor = new AdaptiveQualityGovernor();
  assert.equal(governor.update(10, 'low'), null);
  assert.equal(governor.update(Number.NaN, 'high'), null);
});
