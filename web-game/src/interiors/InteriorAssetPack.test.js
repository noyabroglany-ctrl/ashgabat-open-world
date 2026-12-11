import test from 'node:test';
import assert from 'node:assert/strict';
import { buildInteriorAsset, INTERIOR_ASSET_TYPES } from './InteriorAssetPack.js';

test('all six interior asset types produce valid GLB 2.0 containers', () => {
  assert.deepEqual(INTERIOR_ASSET_TYPES, ['shop', 'apartment', 'office', 'restaurant', 'mall', 'hotel']);
  for (const type of INTERIOR_ASSET_TYPES) {
    const glb = buildInteriorAsset(type);
    assert.equal(glb.toString('ascii', 0, 4), 'glTF');
    assert.equal(glb.readUInt32LE(4), 2);
    assert.equal(glb.readUInt32LE(8), glb.length);
    const jsonLength = glb.readUInt32LE(12);
    assert.equal(glb.readUInt32LE(16), 0x4e4f534a);
    const document = JSON.parse(glb.toString('utf8', 20, 20 + jsonLength).trim());
    assert.ok(document.nodes.length >= 8);
    assert.ok(document.meshes.length >= 4);
    assert.ok(document.materials.length >= 4);
  }
});

test('unknown interior type is rejected instead of silently generating a generic pack', () => {
  assert.throws(() => buildInteriorAsset('unknown'), /Unknown interior asset type/);
});
