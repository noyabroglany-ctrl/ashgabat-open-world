import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { DayNightController } from './CityLighting.js';

test('night lighting keeps the scene readable and enables street lamps', () => {
  const scene = { background: new THREE.Color(), fog: { color: new THREE.Color() } };
  const sun = { position: new THREE.Vector3(), intensity: 0 };
  const hemi = { intensity: 0 };
  const environment = {
    lamps: Array.from({ length: 3 }, () => ({ light: { intensity: 0 } })),
    bulbMaterial: { emissiveIntensity: 0 },
    windowLightMaterial: { emissiveIntensity: 0 }
  };
  const controller = new DayNightController(scene, sun, hemi, environment);
  controller.setTime(21);
  assert.ok(hemi.intensity >= 0.6, 'night hemisphere illumination should not collapse to near-black');
  assert.ok(sun.intensity >= 0.15, 'night fill light should remain enabled');
  assert.ok(environment.lamps.every(lamp => lamp.light.intensity >= 2), 'all registered street lamps should illuminate at night');
  assert.ok(environment.bulbMaterial.emissiveIntensity > 2);
});
