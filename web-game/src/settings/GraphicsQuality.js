import * as THREE from 'three';

export const GRAPHICS_QUALITY = Object.freeze({
  low: Object.freeze({ label: 'LOW', pixelRatio: 0.9, facadeDistance: 95, roofDistance: 140, shadows: false }),
  medium: Object.freeze({ label: 'MEDIUM', pixelRatio: 1.15, facadeDistance: 165, roofDistance: 215, shadows: false }),
  high: Object.freeze({ label: 'HIGH', pixelRatio: 1.5, facadeDistance: 245, roofDistance: 285, shadows: true })
});
export function normalizeGraphicsQuality(value) {
  return Object.hasOwn(GRAPHICS_QUALITY, value) ? value : 'medium';
}
export function getSavedGraphicsQuality(storage) {
  try { return normalizeGraphicsQuality((storage ?? globalThis.localStorage)?.getItem('ashgabat.graphicsQuality')); }
  catch { return 'medium'; }
}
export function applyGraphicsQuality(renderer, district, sun, value) {
  const quality = normalizeGraphicsQuality(value);
  const settings = GRAPHICS_QUALITY[quality];
  renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, settings.pixelRatio));
  renderer.shadowMap.enabled = settings.shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  sun.castShadow = settings.shadows;
  if (settings.shadows) {
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -180, right: 180, top: 180, bottom: -180, near: 1, far: 320 });
    sun.shadow.bias = -0.00015;
    sun.shadow.normalBias = 0.025;
    sun.shadow.camera.updateProjectionMatrix();
  }
  district.setQuality(quality, settings);
  return quality;
}
