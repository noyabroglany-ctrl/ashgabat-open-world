import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {InteriorManager} from './InteriorManager.js';
import {InteriorCollision} from './InteriorCollision.js';

test('six building categories register and interiors load only on entry',()=>{
 const scene=new THREE.Scene();
 const uiRoot={append(){}};
 const manager=new InteriorManager(scene,uiRoot,{quality:'low'});
 const records=Array.from({length:50},(_,i)=>({x:i*20,z:0,width:12,depth:10,entry:{x:i*20,z:7}}));
 assert.equal(manager.registerBuildings(records).length,6);
 assert.equal(manager.active,null);
 const player={position:new THREE.Vector3(0,0,7)};
 const exterior={collides(){return false;}};
 const controller={district:exterior,movementBounds:null};
 const action=manager.getExteriorInteraction(player.position);
 assert.ok(action);
 assert.match(action.activate(player,controller,{yaw:()=>0,setYaw(){},setPitch(){}}),/içine girdiňiz/);
 assert.ok(manager.active.root.parent===scene);
 assert.ok(controller.district instanceof InteriorCollision);
 const activeRoot=manager.active.root;
 assert.equal(manager.exit(player,controller,{setYaw(){},setPitch(){}}),'Binadan daşary çykdyňyz.');
 assert.equal(manager.active,null);
 assert.equal(activeRoot.parent,null);
 assert.equal(controller.district,exterior);
 manager.dispose();
});
