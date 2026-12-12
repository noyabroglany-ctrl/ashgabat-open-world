import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { NPCController } from './NPCController.js';

test('NPC controller accepts the complete Stage 6 behavior state set', () => {
  const scene = new THREE.Scene();
  const materials = [new THREE.MeshStandardMaterial({ color: 0x456789 })];
  const npc = new NPCController(scene, [{ x: 0, z: 0 }, { x: 8, z: 0 }], 0, materials);
  const states = [
    'idle', 'walking', 'running', 'waiting', 'sitting', 'standing',
    'lookingAround', 'talking', 'shopping', 'working', 'enteringBuilding',
    'exitingBuilding', 'boardingBus', 'leavingBus', 'goingHome'
  ];
  for (const state of states) assert.equal(npc.setState(state, 1), true, state);
  npc.dispose();
  materials.forEach((material) => material.dispose());
});

test('NPC controller exposes stable identity, role metadata and schedule', () => {
  const scene = new THREE.Scene();
  const materials = [new THREE.MeshStandardMaterial({ color: 0x456789 })];
  const npc = new NPCController(scene, [{ x: 0, z: 0 }, { x: 8, z: 0 }], 7, materials, {
    npcType: 'shopkeeper',
    displayName: 'Mähri',
    characterModel: '/assets/characters/player.glb'
  });
  assert.equal(npc.npcId, 'npc-7');
  assert.equal(npc.npcType, 'shopkeeper');
  assert.equal(npc.displayName, 'Mähri');
  assert.equal(npc.characterModel, '/assets/characters/player.glb');
  assert.ok(Array.isArray(npc.dailySchedule));
  assert.ok(npc.interactionProfile);
  npc.dispose();
  materials.forEach((material) => material.dispose());
});
