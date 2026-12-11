import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { InteriorElevator } from './InteriorElevator.js';

test('elevator cabin and landing doors animate while carrying the player', () => {
  const scene = new THREE.Scene();
  const elevator = new InteriorElevator(scene, { x: 10, z: 20 }, {
    floorCount: 3,
    floorHeight: 3.4
  });
  const player = new THREE.Group();
  const controller = { floorY: 0 };

  assert.equal(elevator.root.parent, scene);
  assert.equal(elevator.landingDoors.length, 3);
  assert.equal(elevator.cabin.position.y, 0);
  assert.equal(elevator.requestFloor(2, player, controller), true);

  let arrival = null;
  for (let frame = 0; frame < 100 && !arrival; frame++) {
    arrival = elevator.update(0.1) ?? null;
  }

  assert.ok(arrival, 'elevator should complete closing, travel and opening phases');
  assert.equal(arrival.arrivedFloor, 2);
  assert.equal(arrival.rider.player, player);
  assert.equal(elevator.controller.currentFloor, 2);
  assert.ok(Math.abs(elevator.cabin.position.y - 6.8) < 1e-6);
  assert.ok(Math.abs(player.position.y - 6.8) < 1e-6);

  // The cabin and selected landing doors are open at the destination.
  assert.ok(elevator.cabinDoors[0].position.x < -0.9);
  assert.ok(elevator.landingDoors[2][0].position.x < -0.9);
  // The previous floor's landing doors remain closed.
  assert.ok(Math.abs(elevator.landingDoors[0][0].position.x + 0.46) < 1e-6);

  elevator.dispose();
  assert.equal(elevator.root.parent, null);
});
