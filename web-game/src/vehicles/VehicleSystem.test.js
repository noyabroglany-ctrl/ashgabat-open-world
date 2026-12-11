import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { VehicleController } from './VehicleController.js';
import { VehicleCollision } from './VehicleCollision.js';
import { VehicleManager } from './VehicleManager.js';
import { VehicleCamera } from './VehicleCamera.js';
import { VehicleInput } from './VehicleInput.js';
import { getVehicleConfig } from './VehicleConfig.js';

test('vehicle configuration covers all requested classes',()=>{
  for(const type of ['sedan','suv','taxi','bus','cityBus','van','deliveryVan']){
    const config=getVehicleConfig(type);assert.ok(config.mass>0);assert.ok(config.maxSpeed>0);assert.ok(config.wheelbase>0);
  }
});
test('player vehicle accelerates, brakes, steers and reverses',()=>{
  const scene=new THREE.Scene(),v=new VehicleController(scene,'car');
  v.setPlayerMode(true);v.setPlayerInput('throttle',1);
  for(let i=0;i<90;i++)v.update(1/60);
  assert.ok(v.speed>5);assert.ok(v.root.position.z>0);
  v.setPlayerInput('steer',1);for(let i=0;i<60;i++)v.update(1/60);
  assert.ok(v.root.rotation.y>0.05);assert.ok(v.wheels.some(w=>Math.abs(w.rotation.x)>0));
  v.setPlayerInput('throttle',0);v.setPlayerInput('brake',1);
  for(let i=0;i<90;i++)v.update(1/60);
  assert.ok(Math.abs(v.speed)<1);
  v.setPlayerInput('brake',0);v.setPlayerInput('throttle',-.5);
  for(let i=0;i<90;i++)v.update(1/60);
  assert.ok(v.speed<0);
  v.dispose();
});
test('fixed timestep clamps long frames and preserves bounded substeps',()=>{
  const v=new VehicleController(new THREE.Scene(),'suv');v.setTargetSpeed(100);v.update(1);
  assert.ok(v.physics.accumulator<=v.physics.fixedStep);assert.ok(v.speed>0);v.dispose();
});
test('district collision rolls vehicle back and reduces velocity',()=>{
  const v=new VehicleController(new THREE.Scene(),'sedan',0,{collides:()=>true});
  v.setPlayerMode(true);v.setPlayerInput('throttle',1);v.update(.1);
  assert.equal(v.root.position.x,0);assert.equal(v.root.position.z,0);assert.ok(Math.abs(v.speed)<1);v.dispose();
});
test('vehicle manager enters and exits without losing registration',()=>{
  const manager=new VehicleManager(),v=new VehicleController(new THREE.Scene(),'taxi');
  manager.add(v);assert.equal(manager.enter(v),true);assert.equal(v.playerMode,true);
  assert.equal(manager.exit(),v);assert.equal(v.playerMode,false);assert.equal(manager.vehicles.has(v),true);
  manager.dispose();
});
test('vehicle camera follows and supports camera presets',()=>{
  const camera=new THREE.PerspectiveCamera(),v=new VehicleController(new THREE.Scene(),'suv');
  const follow=new VehicleCamera(camera);for(let i=0;i<8;i++)follow.update(v,.05);
  assert.ok(Number.isFinite(camera.position.x));assert.ok(camera.position.distanceTo(v.root.position)>2);
  assert.equal(follow.setMode('wide'),'wide');assert.equal(follow.distance,12);v.dispose();
});
test('touch input holds while pointer is down and releases safely',()=>{
  const listeners={},element={addEventListener:(n,fn)=>{(listeners[n]??=[]).push(fn);},removeEventListener:()=>{},setPointerCapture:()=>{}};
  const v=new VehicleController(new THREE.Scene(),'car'),input=new VehicleInput(()=>v);
  input.bind(element,'throttle',1);listeners.pointerdown[0]({preventDefault(){},pointerId:5});
  assert.equal(v.controls.throttle,1);listeners.pointerup[0]({pointerId:5});assert.equal(v.controls.throttle,0);
  input.dispose();v.dispose();
});
test('vehicle separation prevents overlapping traffic bodies',()=>{
  const a=new VehicleController(new THREE.Scene(),'car'),b=new VehicleController(new THREE.Scene(),'taxi');
  a.root.visible=b.root.visible=true;b.root.position.x=.5;
  assert.equal(VehicleCollision.separate(a,b),true);
  assert.ok(Math.abs(b.root.position.x-a.root.position.x)>1);a.dispose();b.dispose();
});
