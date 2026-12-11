import { VehicleController } from '../vehicles/VehicleController.js';
import { VehicleAI } from './VehicleAI.js';
const ROUTES=[
 [{x:-200,z:-196},{x:-100,z:-196},{x:0,z:-196},{x:100,z:-196},{x:200,z:-196},{x:200,z:-104},{x:100,z:-104},{x:0,z:-104},{x:-100,z:-104},{x:-200,z:-104}],
 [{x:-196,z:200},{x:-196,z:100},{x:-196,z:0},{x:-196,z:-100},{x:-196,z:-200},{x:-104,z:-200},{x:-104,z:-100},{x:-104,z:0},{x:-104,z:100},{x:-104,z:200}],
 [{x:4,z:-200},{x:4,z:-100},{x:4,z:0},{x:4,z:100},{x:4,z:200},{x:96,z:200},{x:96,z:100},{x:96,z:0},{x:96,z:-100},{x:96,z:-200}],
 [{x:196,z:-200},{x:196,z:-100},{x:196,z:0},{x:196,z:100},{x:196,z:200},{x:104,z:200},{x:104,z:100},{x:104,z:0},{x:104,z:-100},{x:104,z:-200}]
];
const LIMITS={low:3,medium:6,high:9};
export class TrafficManager {
 constructor(scene,lights,district=null){
  this.scene=scene;this.trafficLights=lights;this.district=district;this.vehicles=[];this.quality='medium';this.playerVehicle=null;
  for(let i=0;i<LIMITS.high;i++){const type=i===2?'bus':i===5?'truck':i%3===0?'taxi':'car',route=ROUTES[i%ROUTES.length],startIndex=i===2?7:(i*2)%route.length;const vehicle=new VehicleController(scene,type,i,district),ai=new VehicleAI(vehicle,route,i,lights,startIndex);vehicle.root.visible=false;this.vehicles.push({vehicle,ai,route,startIndex});}
  this.setQuality('medium');
 }
 setQuality(level){this.quality=level;this.limit=LIMITS[level]??LIMITS.medium;this.vehicles.forEach((e,i)=>{e.vehicle.root.visible=i<this.limit||e.vehicle===this.playerVehicle;if(e.vehicle.root.visible&&!e.vehicle.initialized){const p=e.route[e.startIndex],next=e.route[(e.startIndex+1)%e.route.length];e.vehicle.root.position.set(p.x,0,p.z);e.vehicle.root.rotation.y=Math.atan2(next.x-p.x,next.z-p.z);e.vehicle.initialized=true;}});}
 setNight(night){this.vehicles.forEach(e=>e.vehicle.setNight(night));}
 update(dt,playerPosition){
  const active=this.vehicles.filter(e=>e.vehicle.root.visible);
  for(let i=0;i<this.vehicles.length;i++){const entry=this.vehicles[i],v=entry.vehicle;if(v===this.playerVehicle)continue;const distance=Math.hypot(v.root.position.x-playerPosition.x,v.root.position.z-playerPosition.z),shouldBeActive=i<this.limit||distance<130;
   if(!shouldBeActive){v.root.visible=false;v.targetSpeed=0;continue;}
   if(!v.initialized){const p=entry.route[entry.startIndex],next=entry.route[(entry.startIndex+1)%entry.route.length];v.root.position.set(p.x,0,p.z);v.root.rotation.y=Math.atan2(next.x-p.x,next.z-p.z);v.initialized=true;}
   v.root.visible=true;if(distance>190){v.root.visible=false;continue;}entry.ai.update(dt,active.map(e=>e.vehicle));v.update(dt);
  }
  if(this.playerVehicle)this.playerVehicle.updatePlayer(dt);
  const visible=this.vehicles.filter(e=>e.vehicle.root.visible);
  for(let i=0;i<visible.length;i++)for(let j=i+1;j<visible.length;j++){const a=visible[i].vehicle,b=visible[j].vehicle,dx=b.root.position.x-a.root.position.x,dz=b.root.position.z-a.root.position.z,d=Math.hypot(dx,dz),min=(a.spec.width+b.spec.width)*.48;if(d>0&&d<min){const push=(min-d)*.5;a.root.position.x-=dx/d*push;a.root.position.z-=dz/d*push;b.root.position.x+=dx/d*push;b.root.position.z+=dz/d*push;a.speed*=.15;b.speed*=.15;}}
 }
 nearest(position,maxDistance=5){let result=null,best=maxDistance;for(const e of this.vehicles){const v=e.vehicle;if(!v.root.visible||v===this.playerVehicle)continue;const d=Math.hypot(v.root.position.x-position.x,v.root.position.z-position.z);if(d<best){best=d;result=v;}}return result;}
 enter(vehicle){this.playerVehicle=vehicle;vehicle.setPlayerMode(true);vehicle.root.visible=true;return vehicle;}
 exit(){if(!this.playerVehicle)return null;const v=this.playerVehicle;v.setPlayerMode(false);this.playerVehicle=null;return v;}
 dispose(){this.vehicles.forEach(e=>e.vehicle.dispose());}
}
