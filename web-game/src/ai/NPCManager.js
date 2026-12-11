import * as THREE from 'three';
import { NavigationSystem } from './NavigationSystem.js';
import { NPCController } from './NPCController.js';
const COLORS=[0x416a83,0x8a6848,0x526c55,0x6f557a,0x9a714b,0x3f6870],LIMITS={low:7,medium:13,high:20};
export class NPCManager {
 constructor(scene,district,trafficLights){
  this.scene=scene;this.navigation=new NavigationSystem(district);this.trafficLights=trafficLights;this.materials=COLORS.map(color=>new THREE.MeshStandardMaterial({color,roughness:.92}));
  this.pool=[];this.activeCount=0;this.quality='medium';this.elapsed=0;
  for(let i=0;i<LIMITS.high;i++){const route=this.navigation.walkRoutes[i%this.navigation.walkRoutes.length]??[{x:0,z:0},{x:8,z:0}];this.pool.push(new NPCController(scene,route,i,this.materials));this.pool[i].root.visible=false;}
  const waiting=[{x:4,z:-100},{x:96,z:100},{x:96,z:-100}];
  waiting.forEach((p,i)=>{const npc=this.pool[i];npc.root.position.set(p.x+1.5,0,p.z+1.5);npc.setState('waiting',6+i*2);});
  const seated=[{x:39,z:39},{x:61,z:61}];
  seated.forEach((p,i)=>{const npc=this.pool[i+3];npc.root.position.set(p.x,0,p.z);npc.setState('sitting',12+i*4);});
  this.setQuality('medium');
 }
 setQuality(level){this.quality=level;this.activeCount=LIMITS[level]??LIMITS.medium;this.pool.forEach((npc,i)=>{npc.active=i<this.activeCount;npc.root.visible=npc.active;});}
 update(dt,playerPosition){
  this.elapsed+=dt;
  for(let i=0;i<this.activeCount;i++){const npc=this.pool[i];try{npc.update(dt,this.navigation,this.trafficLights,playerPosition,this.elapsed);}catch(error){npc.setState('idle',2);console.warn('[NPCManager] NPC update failed:',i,error);}}
  for(let i=0;i<this.activeCount;i++)for(let j=i+1;j<this.activeCount;j++){const a=this.pool[i],b=this.pool[j];if(!a.root.visible||!b.root.visible)continue;const dx=b.root.position.x-a.root.position.x,dz=b.root.position.z-a.root.position.z,d=Math.hypot(dx,dz);if(d>0&&d<.85){const push=(.85-d)*.5;a.root.position.x-=dx/d*push;b.root.position.x+=dx/d*push;a.root.position.z-=dz/d*push;b.root.position.z+=dz/d*push;}}
 }
 getNearest(position,maxDistance=3.2){let nearest=null,best=maxDistance;for(let i=0;i<this.activeCount;i++){const npc=this.pool[i];if(!npc.root.visible)continue;const d=Math.hypot(npc.root.position.x-position.x,npc.root.position.z-position.z);if(d<best){best=d;nearest=npc;}}return nearest;}
 dispose(){this.pool.forEach(npc=>npc.dispose());this.materials.forEach(m=>m.dispose());}
}
