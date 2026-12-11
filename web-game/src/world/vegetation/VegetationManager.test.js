import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { VegetationManager } from './VegetationManager.js';

test('street lamp coverage includes enough real point lights for the district', () => {
  const scene = new THREE.Scene();
  const material = () => new THREE.MeshStandardMaterial();
  const materials = {
    grass: material(), ceramic: material(), flowerA: material(), flowerB: material(),
    leaf: material(), wood: material(), lamp: material(), metal: material(),
    polishedMarble: material()
  };
  new VegetationManager(scene, materials);
  const pointLights = scene.children.filter(child => child.isPointLight);
  assert.ok(pointLights.length >= 16, `expected at least 16 distributed street lights, got ${pointLights.length}`);
});
