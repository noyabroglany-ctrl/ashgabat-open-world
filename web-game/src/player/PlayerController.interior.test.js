import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {PlayerController} from './PlayerController.js';
test('player movement bounds support streamed interiors outside city coordinates and elevated floors',()=>{
 const root=new THREE.Group();root.position.set(1200,3.4,1200);
 const model={setAnimationState(){return true;},hasAnimation(){return false;},update(){}};
 const controller=new PlayerController(root,{collides(){return false;}},model);
 controller.movementBounds={minX:1193,maxX:1207,minZ:1194,maxZ:1206};controller.floorY=3.4;
 controller.update(.04,{yaw:0,input:{x:1,y:0},running:false});
 assert.ok(root.position.x>244);assert.ok(root.position.x<=1207);assert.equal(root.position.y,3.4);
 controller.jump();for(let i=0;i<100;i++)controller.update(.04,{yaw:0,input:{x:0,y:0}});
 assert.equal(root.position.y,3.4);
});
