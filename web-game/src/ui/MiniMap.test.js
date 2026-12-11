import test from 'node:test';
import assert from 'node:assert/strict';
import {MiniMap} from './MiniMap.js';
test('interior minimap renders without external canvas state',()=>{
 const calls=[];const ctx=new Proxy({}, {get:(target,key)=>key==='clearRect'||key==='fillRect'||key==='strokeRect'||key==='beginPath'||key==='arc'||key==='stroke'||key==='fill'||key==='moveTo'||key==='lineTo'||key==='fillText'?((...args)=>calls.push([key,...args])):undefined,set:(target,key,value)=>(target[key]=value,true)});
 const canvas={width:160,getContext:()=>ctx},map=new MiniMap(canvas);
 map.updateInterior({x:0,z:0},{center:{x:0,z:0},width:14,depth:12,type:'apartment',items:[]},1);
 assert.ok(calls.some(x=>x[0]==='fillText'&&x[1]==='GAT 2'));
});
