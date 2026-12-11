import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createInteriorMaterials} from './InteriorMaterials.js';
import {generateInterior} from './InteriorGenerator.js';
test('six interior types generate room shells, furniture, doors and lighting',()=>{
 const materials=createInteriorMaterials('low');
 for(const type of ['shop','apartment','office','restaurant','mall','hotel']){
  const room=generateInterior({id:type,type,name:type,center:{x:0,z:0},materials,quality:'low'});
  assert.ok(room.root.children.length>=10);assert.ok(room.doorPivot);assert.ok(room.lighting.lights.length===4);
  assert.ok(room.items.length>0);
  if(type==='restaurant'||type==='shop'||type==='office'||type==='hotel')assert.ok(room.npcs.length>0);
 }
});
test('apartment contains room partitions and bathroom furniture',()=>{
 const room=generateInterior({id:'a',type:'apartment',name:'Apartment',center:{x:0,z:0},materials:createInteriorMaterials()});
 assert.equal(room.root.children.filter(x=>x.name==='apartment-partition').length,6);assert.equal(room.internalDoors.length,3);assert.equal(room.items.filter(x=>x.action==='internalDoor').length,3);
 assert.ok(room.root.children.some(x=>x.name==='furniture-bathroom'));
 assert.ok(room.furnitureColliders.length>=10);
});
test('restaurant includes menu and customer seating interactions',()=>{
 const room=generateInterior({id:'r',type:'restaurant',name:'Restaurant',center:{x:0,z:0},materials:createInteriorMaterials()});
 assert.ok(room.items.some(x=>x.action==='menu'));assert.ok(room.items.some(x=>x.action==='sit'));assert.ok(room.npcs.length>=2);
});
