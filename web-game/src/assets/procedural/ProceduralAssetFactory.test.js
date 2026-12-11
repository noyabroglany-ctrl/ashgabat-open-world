import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { ProceduralAssetFactory } from './ProceduralAssetFactory.js';
import { validateAsset } from './AssetValidator.js';
import { disposeModel } from './GeometryUtils.js';

const cases = [
  ['sedan', 'createSedan'], ['compactCar', 'createCompactCar'], ['suv', 'createSUV'],
  ['taxi', 'createTaxi'], ['cityBus', 'createCityBus'], ['deliveryVan', 'createDeliveryVan'],
  ['modernBuilding', 'createModernBuilding'], ['marbleBuilding', 'createMarbleBuilding'],
  ['shopBuilding', 'createShopBuilding'], ['tree', 'createTree'], ['bush', 'createBush'],
  ['bench', 'createBench'], ['streetLamp', 'createStreetLamp'],
  ['trafficLight', 'createTrafficLight'], ['busStop', 'createBusStop']
];

test('all 15 procedural asset generators produce valid THREE groups', () => {
  const factory = new ProceduralAssetFactory();
  for (const [id, method] of cases) {
    const model = factory[method]({ quality: 'MEDIUM', seed: 12345 });
    const result = validateAsset(model);
    assert.equal(result.valid, true, id + ': ' + result.errors.join(', '));
    assert.ok(result.meshCount >= 2, id + ' should contain multiple mesh components');
    assert.ok(result.triangleCount > 0);
    assert.ok(result.materialCount > 0);
    assert.ok(result.dimensions.x > 0 && result.dimensions.y > 0 && result.dimensions.z > 0);
    assert.equal(model.position.length(), 0);
    disposeModel(model);
  }
  factory.materials.dispose();
});

test('seeded procedural foliage is deterministic', () => {
  const factory = new ProceduralAssetFactory();
  const a = factory.createTree({ seed: 77, quality: 'HIGH' });
  const b = factory.createTree({ seed: 77, quality: 'HIGH' });
  const positions = root => { const values=[]; root.traverse(n=>{if(n.isMesh)values.push(n.position.x,n.position.y,n.position.z);}); return values; };
  assert.deepEqual(positions(a), positions(b));
  disposeModel(a); disposeModel(b); factory.materials.dispose();
});

test('LOW, MEDIUM and HIGH quality tiers are accepted', () => {
  const factory = new ProceduralAssetFactory();
  for (const quality of ['LOW', 'MEDIUM', 'HIGH']) {
    const model = factory.createSedan({ quality, seed: 3 });
    assert.equal(model.userData.asset.quality, quality);
    assert.ok(validateAsset(model).valid);
    disposeModel(model);
  }
  factory.materials.dispose();
});

test('registry exposes all procedural asset ids', () => {
  const factory = new ProceduralAssetFactory();
  assert.equal(factory.registry.list().length, 15);
  assert.equal(factory.registry.has('sedan'), true);
  const model = factory.registry.create('bench', { seed: 2 });
  assert.ok(validateAsset(model).valid);
  disposeModel(model); factory.materials.dispose();
});

test('validator rejects non-finite geometry coordinates', () => {
  const root = new THREE.Group(), geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([0,0,0, 1,0,0, 0,1,0],3));
  geometry.setIndex([0,1,2]);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial());
  mesh.scale.set(1,1,1); root.add(mesh);
  geometry.attributes.position.setX(0, Number.NaN);
  assert.equal(validateAsset(root).valid, false);
  disposeModel(root);
});
