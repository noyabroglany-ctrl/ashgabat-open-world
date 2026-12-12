import test from 'node:test';
import assert from 'node:assert/strict';
import { createGameAnythingBridge } from '../src/qa/GameAnythingBridge.js';

function fixture() {
  const player = { position: { x: 0, y: 0, z: 0, set(x,y,z) { this.x=x; this.y=y; this.z=z; } } };
  const manager = {
    definitions: [{ id: 'story-1' }, { id: 'story-2' }, { id: 'side-1', sideQuest: true }],
    states: { 'story-1': 'Active', 'story-2': 'Locked', 'side-1': 'Available' },
    snapshot() { return { states: { ...this.states } }; },
    restore(value) { if (!value?.states) return false; this.states = { ...value.states }; return true; }
  };
  const missionController = {
    manager,
    snapshot() { return { manager: manager.snapshot(), visited: [] }; },
    restore(value) { return manager.restore(value?.manager); }
  };
  const economy = { balance: 250, snapshot() { return { balance: this.balance }; }, restore(v) { if (!Number.isFinite(v?.balance)) return false; this.balance=v.balance; return true; } };
  const playerProfile = { xp: 0, snapshot() { return { xp: this.xp }; }, restore(v) { if (!Number.isFinite(v?.xp)) return false; this.xp=v.xp; return true; } };
  const interactions = { current: null, calls: 0, activate() { if (!this.current) return false; this.calls++; return 'activated'; } };
  return { player, manager, missionController, economy, playerProfile, interactions };
}

test('bridge exposes serializable state and reports progress from real story mission states', () => {
  const f = fixture();
  const api = createGameAnythingBridge(f);
  assert.equal(api.version, 1);
  assert.equal(api.status(), 'playing');
  assert.equal(api.progress(), 0);
  assert.doesNotThrow(() => JSON.stringify(api.state()));
  f.manager.states['story-1'] = 'Completed';
  assert.equal(api.progress(), 0.5);
});

test('only a currently available world interaction becomes a legal action', () => {
  const f = fixture();
  const api = createGameAnythingBridge(f);
  assert.deepEqual(api.legalActions().map(x => x.id), ['wait']);
  f.interactions.current = { label: 'GEPLENIŞ' };
  assert.deepEqual(api.legalActions().map(x => x.id), ['interact', 'wait']);
  assert.equal(api.step('interact').lastAction, 'interact');
  assert.equal(f.interactions.calls, 1);
  assert.equal(api.step('teleport'), false);
});

test('seeded reset restores the initial player, mission, economy and profile snapshot', () => {
  const f = fixture();
  const api = createGameAnythingBridge(f);
  api.reset(2026);
  f.player.position.set(50, 0, 50);
  f.manager.states['story-1'] = 'Completed';
  f.economy.balance = 10;
  f.playerProfile.xp = 99;
  api.reset(2026);
  assert.deepEqual([f.player.position.x, f.player.position.y, f.player.position.z], [0,0,0]);
  assert.equal(f.manager.states['story-1'], 'Active');
  assert.equal(f.economy.balance, 250);
  assert.equal(f.playerProfile.xp, 0);
  assert.equal(api.state().seed, 2026);
});

test('restore rejects malformed snapshots without changing live game state', () => {
  const f = fixture();
  const api = createGameAnythingBridge(f);
  f.player.position.set(12, 0, 9);
  const before = JSON.stringify(api.state());
  assert.equal(api.restore({ version: 1, player: { x: 'bad', y: 0, z: 0 } }), false);
  assert.equal(JSON.stringify(api.state()), before);
});

test('mission completion status and progress are derived from story state, not adapter actions', () => {
  const f = fixture();
  const api = createGameAnythingBridge(f);
  f.manager.states['story-1'] = 'Completed';
  f.manager.states['story-2'] = 'Completed';
  assert.equal(api.status(), 'won');
  assert.equal(api.progress(), 1);
  assert.equal(api.phase(), 'complete');
});
