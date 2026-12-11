import test from 'node:test';
import assert from 'node:assert/strict';
import { GRAPHICS_QUALITY, normalizeGraphicsQuality } from './GraphicsQuality.js';
test('all graphics presets have expected quality trade-offs',()=>{
 assert.deepEqual(Object.keys(GRAPHICS_QUALITY),['low','medium','high']);
 assert.equal(GRAPHICS_QUALITY.low.shadows,false);
 assert.equal(GRAPHICS_QUALITY.medium.shadows,false);
 assert.equal(GRAPHICS_QUALITY.high.shadows,true);
 assert.ok(GRAPHICS_QUALITY.low.pixelRatio<GRAPHICS_QUALITY.medium.pixelRatio);
 assert.ok(GRAPHICS_QUALITY.medium.pixelRatio<GRAPHICS_QUALITY.high.pixelRatio);
});
test('known graphics presets normalize without changing',()=>{
 for(const level of ['low','medium','high'])assert.equal(normalizeGraphicsQuality(level),level);
});
test('invalid and missing presets safely default to medium',()=>{
 assert.equal(normalizeGraphicsQuality('ultra'),'medium');
 assert.equal(normalizeGraphicsQuality(null),'medium');
});
