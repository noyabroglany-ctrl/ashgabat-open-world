import * as THREE from 'three';
const STOPS=[{x:4,z:-100,name:'Aşgabat merkezi'},{x:96,z:100,name:'Seýilgäh duralgasy'},{x:96,z:-100,name:'Gündogar duralgasy'}];
export class BusSystem {
 constructor(scene,traffic){this.scene=scene;this.traffic=traffic;this.stops=STOPS;this.bus=traffic.vehicles.find(e=>e.vehicle.type==='bus')?.vehicle??null;this.currentStop=-1;this.wait=0;this.passengers=0;this.buildStops();}
 buildStops(){
  const poleMat=new THREE.MeshStandardMaterial({color:0x344d59,metalness:.4,roughness:.6}),signMat=new THREE.MeshStandardMaterial({color:0x3e9a8e,emissive:0x123a34,emissiveIntensity:.2});
  for(const stop of this.stops){const g=new THREE.Group();g.position.set(stop.x+3,0,stop.z+3);this.scene.add(g);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,2.8,6),poleMat);pole.position.y=1.4;g.add(pole);const sign=new THREE.Mesh(new THREE.BoxGeometry(.75,.95,.12),signMat);sign.position.set(0,2.45,0);g.add(sign);const bench=new THREE.Mesh(new THREE.BoxGeometry(1.8,.15,.55),poleMat);bench.position.set(-1,.55,0);g.add(bench);const roof=new THREE.Mesh(new THREE.BoxGeometry(2.6,.12,1.1),poleMat);roof.position.set(-.5,2.9,0);g.add(roof);}
 }
 update(dt){
  if(!this.bus||!this.bus.root.visible)return;const p=this.bus.root.position;
  const near=this.stops.reduce((best,s,i)=>{const d=Math.hypot(s.x-p.x,s.z-p.z);return d<best.d?{d,i}:best;},{d:Infinity,i:-1});
  if(near.d<5){if(this.currentStop!==near.i){this.currentStop=near.i;this.wait=4;this.passengers=Math.max(0,this.passengers-1)+(near.i%2?2:1);}if(this.wait>0){this.wait=Math.max(0,this.wait-dt);this.bus.setTargetSpeed(0);this.bus.speed=Math.max(0,this.bus.speed-dt*15);}}
  else if(this.wait<=0)this.currentStop=-1;
 }
 getNearbyStop(position,maxDistance=18){return this.stops.map(s=>({...s,distance:Math.hypot(s.x-position.x,s.z-position.z)})).filter(s=>s.distance<maxDistance).sort((a,b)=>a.distance-b.distance)[0]??null;}
 getStatus(){return this.currentStop>=0?this.stops[this.currentStop].name:'Ugur boýunça hereket edýär';}
 getStop(index){return Number.isInteger(index)?this.stops[index]??null:null;}
 isStoppedAt(index){return this.currentStop===index&&this.wait>0;}
 getNextStop(index=this.currentStop){return this.stops.length?this.stops[(Math.max(0,index)+1)%this.stops.length]:null;}
}
