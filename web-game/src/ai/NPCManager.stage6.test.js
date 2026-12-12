import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { NPCManager } from './NPCManager.js';

function makeManager() {
  return new NPCManager(new THREE.Scene(), { collides: () => false }, null, { loadModels: false, quality: 'medium' });
}

test('NPC manager pools actors and applies LOW MEDIUM HIGH population limits and LOD distances', () => {
  const manager = makeManager();
  assert.equal(manager.activeCount, 13);
  manager.setQuality('low');
  assert.equal(manager.activeCount, 7);
  assert.equal(manager.pool[0].lodDistance, 42);
  manager.setQuality('high');
  assert.equal(manager.activeCount, 20);
  assert.equal(manager.pool[0].lodDistance, 105);
  manager.dispose();
});

test('NPC passengers board a bus, remain hidden while riding, and leave at the next stop', () => {
  const manager = makeManager();
  const npc = manager.pool[0];
  npc.root.position.set(5.5, 0, -98.5);
  npc.setState('waiting', 10);
  const buses = {
    stops: [{ x: 4, z: -100 }, { x: 96, z: 100 }, { x: 96, z: -100 }],
    currentStop: 0,
    wait: 2
  };
  manager.updateTransit(buses, 0.5);
  assert.equal(npc.state, 'boardingBus');
  manager.updateTransit(buses, 0.4);
  assert.equal(npc.root.visible, false);
  buses.currentStop = 1;
  manager.updateTransit(buses, 0.1);
  assert.equal(npc.state, 'leavingBus');
  assert.equal(npc.root.visible, true);
  manager.updateTransit(buses, 0.9);
  assert.equal(npc.state, 'walking');
  assert.equal(manager.busRiders.has(npc.npcId), false);
  manager.dispose();
});

test('working NPCs enter registered interiors and exit when their daily schedule changes', () => {
  const manager = makeManager();
  manager.setInteriorManager({ buildings: [
    { id: 'office-1', type: 'office', name: 'Ofis merkezi', entry: { x: 20, z: 20 } },
    { id: 'home-1', type: 'apartment', name: 'Ýaşaýyş öýi', entry: { x: 60, z: 60 } }
  ] });
  const npc = manager.pool[1];
  npc.root.position.set(0, 0, 0);
  manager.updateSchedules(9);
  assert.equal(npc.commutingToWork, true);
  assert.equal(npc.destinationBuilding.name, 'Ofis merkezi');
  npc.root.position.set(21.4, 0, 21.4);
  manager.handleBuildingTransitions(npc);
  assert.equal(npc.state, 'enteringBuilding');
  npc.stateMachine.remaining = 0;
  manager.handleBuildingTransitions(npc);
  assert.equal(npc._insideBuilding, true);
  assert.equal(npc.root.visible, false);
  manager.updateSchedules(18);
  assert.equal(npc._insideBuilding, false);
  assert.equal(npc._exitingBuilding, true);
  npc.stateMachine.remaining = 0;
  manager.handleBuildingTransitions(npc);
  assert.equal(npc.state, 'walking');
  manager.dispose();
});
