import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { InteriorManager } from './InteriorManager.js';
import { InteriorCollision } from './InteriorCollision.js';

test('office elevator carries the player and changes floor only after arrival',()=>{
 const scene=new THREE.Scene(),manager=new InteriorManager(scene,{append(){}},{quality:'low'});
 const building={id:'office-test',type:'office',name:'Office',index:0,record:{floors:3}};manager.buildings=[building];
 const player={position:new THREE.Vector3(0,0,0)},exterior={collides(){return false;}},controller={district:exterior,movementBounds:null,floorY:0};
 manager.enter(building,player,controller,{});assert.ok(manager.active.elevator);
 assert.equal(manager.requestElevatorFloor(2,player,controller),'3-nji gata lift bilen barýarsyňyz.');
 assert.equal(manager.active.floorIndex,0);assert.equal(manager.isRidingElevator,true);
 for(let i=0;i<70;i++)manager.update(.1);
 assert.equal(manager.active.floorIndex,2);assert.equal(controller.floorY,6.8);assert.equal(player.position.y,6.8);assert.equal(manager.isRidingElevator,false);manager.dispose();
});

test('six matching building types register and interiors load lazily',()=>{
 const scene=new THREE.Scene(),uiRoot={append(){}},manager=new InteriorManager(scene,uiRoot,{quality:'low'});
 const types=['shop','residential','office','cafe','mall','residential'];
 const records=types.map((type,i)=>({x:i*20,z:0,width:12,depth:10,floors:i===5?9:4,type,entry:{x:i*20,z:7}}));
 assert.equal(manager.registerBuildings(records).length,6);assert.equal(manager.active,null);
 const building=manager.buildings[2],player={position:new THREE.Vector3(0,0,7)},exterior={collides(){return false;}};
 const controller={district:exterior,movementBounds:null,floorY:0};
 assert.match(manager.enter(building,player,controller,{yaw:()=>0,setYaw(){},setPitch(){}}),/içine girdiňiz/);
 assert.ok(player.position.x>244);assert.ok(controller.district instanceof InteriorCollision);
 assert.equal(manager.active.floorRooms.length,1);
 const result=manager.switchFloor(1,player,controller);assert.match(result,/2-nji gat/);
 assert.equal(manager.active.floorRooms.length,2);assert.equal(controller.floorY,3.4);assert.equal(player.position.y,3.4);
 manager.switchFloor(0,player,controller);manager.active.doorOpen=true;
 assert.equal(manager.exit(player,controller,{setYaw(){},setPitch(){}}),'Binadan daşary çykdyňyz.');
 assert.equal(manager.active,null);assert.equal(controller.district,exterior);assert.equal(controller.floorY,0);manager.dispose();
});

test('entrance must be opened before exit',()=>{
 const scene=new THREE.Scene(),manager=new InteriorManager(scene,{append(){}},{quality:'low'});
 const building={id:'x',type:'shop',name:'Shop',index:0,record:{floors:2}};manager.buildings=[building];
 const player={position:new THREE.Vector3(0,0,0)},controller={district:{},floorY:0};
 manager.enter(building,player,controller,{});const exit={action:'exit'};
 assert.equal(manager.activate(exit,player,controller),'Ilki giriş gapysyny açyň.');
 manager.active.doorOpen=true;assert.equal(manager.activate(exit,player,controller,{}),'Binadan daşary çykdyňyz.');manager.dispose();
});
