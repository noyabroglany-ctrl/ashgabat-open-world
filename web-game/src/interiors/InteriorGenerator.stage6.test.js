import test from 'node:test';
import assert from 'node:assert/strict';
import { createInteriorMaterials } from './InteriorMaterials.js';
import { generateInterior } from './InteriorGenerator.js';

test('interior workers and customers expose dialogue metadata and interaction points', () => {
  const materials = createInteriorMaterials('medium');
  const room = generateInterior({ id: 'stage6-test', type: 'restaurant', name: 'Test', center: { x: 0, z: 0 }, materials });
  const talkItems = room.items.filter((item) => item.action === 'talk');
  assert.equal(talkItems.length, room.npcs.length);
  assert.ok(room.npcs.every((npc) => npc.userData.npcId && npc.userData.npcType && npc.userData.dailySchedule));
  room.root.traverse((object) => object.geometry?.dispose?.());
  Object.values(materials).forEach((material) => material.dispose?.());
});
