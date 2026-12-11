import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAnimationClip } from './AnimationClipMap.js';
test('GLB locomotion clip names resolve to the requested state', () => {
  const clips = [{ name: 'Idle-loop' }, { name: 'Walk-loop' }, { name: 'Run-loop' }, { name: 'Jump' }];
  assert.equal(resolveAnimationClip(clips, 'idle')?.name, 'Idle-loop');
  assert.equal(resolveAnimationClip(clips, 'walk')?.name, 'Walk-loop');
  assert.equal(resolveAnimationClip(clips, 'run')?.name, 'Run-loop');
  assert.equal(resolveAnimationClip(clips, 'jump')?.name, 'Jump');
});
test('optional clips are reported missing rather than fabricated', () => {
  const clips = [{ name: 'Idle-loop' }, { name: 'Walk-loop' }];
  for (const state of ['fall', 'land', 'turn', 'stop']) assert.equal(resolveAnimationClip(clips, state), null);
});
