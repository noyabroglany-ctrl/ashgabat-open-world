import test from 'node:test';
import assert from 'node:assert/strict';
import { SaveSystem } from './SaveSystem.js';

function storage(){const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};}
test('save system round-trips a versioned game snapshot',()=>{
 const store=storage(),save=new SaveSystem(store);
 const snapshot={player:{x:12,z:-4},money:300,missions:{activeId:'a'}};
 assert.equal(save.save(snapshot),true);
 assert.deepEqual(save.load(),{version:1,...snapshot});
});
test('save system handles corrupt data and invalid snapshots safely',()=>{
 const store=storage(),save=new SaveSystem(store);
 assert.equal(save.save({player:{x:Infinity,z:0}}),false);
 store.setItem('ashgabat.openworld.save.v1','{bad json');
 assert.equal(save.load(),null);
});