import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createInteriorMaterials } from './InteriorMaterials.js';
import { createInteriorNPCs, upgradeInteriorNPCs, setInteriorNPCState, updateInteriorNPCs, disposeInteriorNPCs } from './InteriorNPCs.js';
import { InteriorLoader } from './InteriorLoader.js';

test('interior NPCs upgrade to independent animated GLB clones', () => {
  const root = new THREE.Group();
  const npcs = createInteriorNPCs(root, 'restaurant', createInteriorMaterials('low'));
  const template = new THREE.Group();
  template.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial()));
  const idle = new THREE.AnimationClip('Idle-loop', 1, [
    new THREE.NumberKeyframeTrack('.position[y]', [0, 1], [0, 0.2])
  ]);
  assert.equal(upgradeInteriorNPCs(npcs, { scene: template, animations: [idle] }, 'low'), npcs.length);
  assert.ok(npcs.every(npc => npc.userData.model));
  assert.notEqual(npcs[0].userData.model, npcs[1].userData.model);
  assert.notEqual(npcs[0].userData.mixer, npcs[1].userData.mixer);
  assert.notEqual(npcs[0].userData.model.children[0], npcs[1].userData.model.children[0]);
  assert.equal(setInteriorNPCState(npcs[0], 'idle'), true);
  updateInteriorNPCs(npcs, 0.25);
  assert.ok(npcs[0].userData.mixer.time > 0);
});

test('NPC animation state reports unavailable clips without throwing', () => {
  const root = new THREE.Group();
  const npcs = createInteriorNPCs(root, 'shop', createInteriorMaterials('low'));
  const idle = new THREE.AnimationClip('Idle-loop', 1, [
    new THREE.NumberKeyframeTrack('.position[y]', [0, 1], [0, 0.1])
  ]);
  const template = new THREE.Group();
  template.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial()));
  upgradeInteriorNPCs(npcs, { scene: template, animations: [idle] }, 'low');
  assert.equal(setInteriorNPCState(npcs[0], 'talk'), false);
  assert.equal(setInteriorNPCState(npcs[0], 'idle'), true);
});

test('disposing an interior does not dispose geometry shared with the cached GLB', () => {
  const root = new THREE.Group();
  const npcs = createInteriorNPCs(root, 'shop', createInteriorMaterials('low'));
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  let disposed = false;
  geometry.addEventListener('dispose', () => { disposed = true; });
  const template = new THREE.Group();
  template.add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial()));
  upgradeInteriorNPCs(npcs, { scene: template, animations: [] }, 'low');
  const room = new THREE.Group();
  room.add(root);
  disposeInteriorNPCs(npcs);
  new InteriorLoader().dispose(room);
  assert.equal(disposed, false);
});
