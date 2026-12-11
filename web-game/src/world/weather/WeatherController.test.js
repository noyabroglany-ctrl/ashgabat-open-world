import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { WeatherController } from './WeatherController.js';

test('weather presets change fog, road wetness and precipitation visibility', () => {
  const scene = new THREE.Scene();
  const road = new THREE.MeshPhysicalMaterial({ roughness: 0.95, clearcoat: 0.12 });
  const weather = new WeatherController(scene, road);
  weather.setWeather('rain');
  assert.equal(weather.current, 'rain');
  assert.ok(road.roughness < 0.5);
  assert.equal(road.clearcoat, 0.42);
  assert.equal(weather.precipitation.visible, true);
  weather.setWeather('clear');
  assert.equal(weather.precipitation.visible, false);
  assert.equal(road.roughness, 0.95);
  assert.equal(road.clearcoat, 0.12);
});
