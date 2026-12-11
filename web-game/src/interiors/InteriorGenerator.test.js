import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createInteriorMaterials} from './InteriorMaterials.js';
import {generateInterior} from './InteriorGenerator.js';
test('six building types generate room geometry, doors, lights and interactions',()=>{
 const materials=createInteriorMaterials('low');
 for(const type of ['shop','apartment','office','restaurant','mall','hotel']){
  const room=generateInterior({id:type,type,name:type,center:{x:1000,z:1000},materials,quality:'low'});
  assert.ok(room.root instanceof THREE.Group);assert.ok(room.root.children.length>=10);
  assert.ok(room.doorPivot);assert.ok(room.lighting.lights.length>=1);assert.ok(room.items.length>0);
 }
});
test('restaurant includes menu and seating interactions',()=>{
 const room=generateInterior({id:'r',type:'restaurant',name:'Restaurant',center:{x:0,z:0},materials:createInteriorMaterials()});
 assert.ok(room.items.some(x=>x.action==='menu'));assert.ok(room.items.some(x=>x.action==='sit'));
});
