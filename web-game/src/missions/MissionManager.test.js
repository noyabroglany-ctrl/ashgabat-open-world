import test from 'node:test';
import assert from 'node:assert/strict';
import { MissionManager } from './MissionManager.js';
import { MissionProgress } from './MissionProgress.js';
import { MissionRewards } from './MissionRewards.js';
import { MissionValidator } from './MissionValidator.js';
const defs = [
  { id: 'one', title: 'Birinji', objectives: [{ id: 'a', type: 'TalkToNPC', target: 1 }, { id: 'b', type: 'EnterBuilding', target: 1 }], rewards: { money: 25, xp: 100 }, unlocks: ['two'] },
  { id: 'two', title: 'Ikinji', objectives: [{ id: 'c', type: 'CollectObject', target: 2 }], rewards: { xp: 200 } }
];
test('validates mission definitions and rejects duplicate objective IDs', () => {
  assert.equal(MissionValidator.validateDefinition(defs[0]), true);
  assert.equal(MissionValidator.validateDefinition({ ...defs[0], objectives: [{ id: 'x', type: 'TalkToNPC', target: 1 }, { id: 'x', type: 'ExitVehicle', target: 1 }] }), false);
});
test('records sequential objectives and unlocks the next chapter', () => {
  const manager = new MissionManager(defs); assert.equal(manager.start('one'), true);
  assert.equal(manager.record('EnterBuilding'), false);
  assert.equal(manager.record('TalkToNPC'), true);
  assert.equal(manager.record('EnterBuilding'), true);
  assert.equal(manager.states.one, 'Completed'); assert.equal(manager.states.two, 'Available');
});
test('pause, resume and abandon preserve explicit mission states', () => {
  const manager = new MissionManager(defs); manager.start('one');
  assert.equal(manager.pause(), true); assert.equal(manager.states.one, 'Paused');
  assert.equal(manager.resume(), true); assert.equal(manager.states.one, 'Active');
  assert.equal(manager.abandon(), true); assert.equal(manager.states.one, 'Abandoned');
});
test('objective payload can target one objective without incrementing another', () => {
  const progress = new MissionProgress({ id: 'x', title: 'x', objectives: [{ id: 'a', type: 'ReachLocation', target: 1 }, { id: 'b', type: 'ReachLocation', target: 1, parallel: true }] });
  progress.record('ReachLocation', { objectiveId: 'b' }); assert.deepEqual(progress.snapshot(), { a: 0, b: 1 });
});
test('rewards calculate levels and preserve unlock collections', () => {
  const rewards = new MissionRewards(); rewards.grant({ money: 10, xp: 500, reputation: 2, locations: ['north'] });
  assert.equal(rewards.level, 3); assert.equal(rewards.money, 10); assert.deepEqual(rewards.unlockedLocations, ['north']);
});
test('snapshot restores valid state and rejects malformed progress', () => {
  const manager = new MissionManager(defs); manager.start('one'); manager.record('TalkToNPC');
  const saved = manager.snapshot(); const copy = new MissionManager(defs);
  assert.equal(copy.restore(saved), true); assert.deepEqual(copy.snapshot(), saved);
  const bad = structuredClone(saved); bad.progress.one.a = 99;
  assert.equal(copy.restore(bad), false);
});
test('repeatable mission progress resets after completion', () => {
  const repeat = [{ id: 'repeat', title: 'Gaýtalanýan', repeatable: true, objectives: [{ id: 'x', type: 'TakePhoto', target: 1 }] }];
  const manager = new MissionManager(repeat); manager.start('repeat'); manager.record('TakePhoto');
  assert.equal(manager.states.repeat, 'Available'); manager.start('repeat'); assert.equal(manager.progress.repeat.values.x, 0);
});

test('parallel objectives may progress while an earlier sequential objective is pending', () => {
  const progress = new MissionProgress({ id: 'parallel', title: 'Parallel', objectives: [
    { id: 'first', type: 'TalkToNPC', target: 1 },
    { id: 'optional', type: 'TakePhoto', target: 1, parallel: true },
    { id: 'last', type: 'EnterBuilding', target: 1 }
  ] });
  assert.equal(progress.record('TakePhoto'), true);
  assert.equal(progress.record('EnterBuilding'), false);
  assert.equal(progress.record('TalkToNPC'), true);
  assert.equal(progress.record('EnterBuilding'), true);
});
