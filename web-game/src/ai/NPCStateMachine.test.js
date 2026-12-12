import test from 'node:test';
import assert from 'node:assert/strict';
import { NPCStateMachine, NPC_STATES } from './NPCStateMachine.js';

test('state machine accepts all requested NPC states and rejects unknown states', () => {
  const machine = new NPCStateMachine();
  for (const state of NPC_STATES) assert.equal(machine.setState(state, 1), true, state);
  assert.equal(machine.setState('teleporting', 1), false);
});

test('timed states expire deterministically and preserve transition history', () => {
  const machine = new NPCStateMachine('walking');
  machine.setState('waiting', 0.5);
  assert.equal(machine.update(0.2), false);
  assert.equal(machine.snapshot().previousState, 'walking');
  assert.equal(machine.update(0.25), false);
  assert.equal(machine.update(0.05), true);
  assert.equal(machine.snapshot().remaining, 0);
});
