import * as THREE from 'three';
import { getVehicleConfig } from './VehicleConfig.js';
import { VehiclePhysics } from './VehiclePhysics.js';
import { VehicleAudio } from './VehicleAudio.js';
const SPECS={car:{width:1.85,height:1.35,length:4.1,color:0x536b7a},taxi:{width:1.9,height:1.4,length:4.2,color:0xd8b33f},bus:{width:2.45,height:2.8,length:8.2,color:0xd5d8d5},truck:{width:2.35,height:2.35,length:6.2,color:0x8a9a9e},suv:{width:2.05,height:1.8,length:4.65,color:0x68747d},van:{width:2.05,height:2.1,length:5.2,color:0x8b9a9d}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export class VehicleController {
 constructor(scene,type='car',index=0,district=null){
  this.scene=scene;this.type=type;this.index=index;this.spec={...(SPECS[type]??SPECS.car),...(getVehicleConfig(type))};this.district=district;this.maxSpeed=getVehicleConfig(type).maxSpeed;
  this.speed=0;this.targetSpeed=0;this.steeringTarget=0;this.playerMode=false;this.controls={throttle:0,steer:0,brake:0};this.audio=new VehicleAudio();
  this.root=new THREE.Group();this.root.name='vehicle-'+type+'-'+index;scene.add(this.root);this.build();this.initialized=false;this.collisionRadius=this.spec.length*.48;
  this.physics=new VehiclePhysics(this);
 }
 build(){
  const s=SPECS[this.type]??SPECS.car,paint=new THREE.MeshStandardMaterial({color:s.color,metalness:.58,roughness:.32}),glass=new THREE.MeshStandardMaterial({color:0x243e50,metalness:.2,roughness:.18}),dark=new THREE.MeshStandardMaterial({color:0x17212a,roughness:.8});
  this.headlightMaterial=new THREE.MeshStandardMaterial({color:0xfff1c2,emissive:0xffd98b,emissiveIntensity:.15});
  const body=new THREE.Mesh(new THREE.BoxGeometry(s.width,s.height*.48,s.length),paint);body.name='Body';body.position.y=s.height*.42;this.root.add(body);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(s.width*.82,s.height*.43,s.length*(this.type==='bus'?.76:.48)),glass);cabin.name='Windows';cabin.position.set(0,s.height*.84,this.type==='bus'?.05:-.18);this.root.add(cabin);
  if(this.type==='bus'){
   for(let z=-s.length*.32;z<=s.length*.32;z+=1.35){const w=new THREE.Mesh(new THREE.BoxGeometry(.035,1.05,.8),glass);w.name='PassengerWindow';w.position.set(s.width*.43,1.9,z);this.root.add(w);const w2=w.clone();w2.position.x=-s.width*.43;this.root.add(w2);}
   const stripe=new THREE.Mesh(new THREE.BoxGeometry(s.width+.03,.18,s.length*.9),new THREE.MeshStandardMaterial({color:0x3f8b86}));stripe.name='Livery';stripe.position.y=1.1;this.root.add(stripe);
  }else if(this.type==='truck'||this.type==='van'){const cargo=new THREE.Mesh(new THREE.BoxGeometry(s.width*.94,1.25,s.length*.53),new THREE.MeshStandardMaterial({color:0x9aa8a8,roughness:.7}));cargo.name='CargoBody';cargo.position.set(0,1.6,-.85);this.root.add(cargo);}
  else{const roof=new THREE.Mesh(new THREE.BoxGeometry(s.width*.72,.12,s.length*.34),paint);roof.name='Roof';roof.position.set(0,s.height*.9,-.15);this.root.add(roof);}
  this.wheels=[];for(const x of [-s.width*.48,s.width*.48])for(const z of [-s.length*.31,s.length*.31]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.18,12),dark);wheel.name='Wheel';wheel.rotation.z=Math.PI/2;wheel.position.set(x,.34,z);wheel.userData.radius=.34;wheel.userData.front=z>s.length*.1;this.root.add(wheel);this.wheels.push(wheel);}
  for(const x of [-s.width*.32,s.width*.32]){const head=new THREE.Mesh(new THREE.BoxGeometry(.34,.18,.06),this.headlightMaterial);head.name='Headlight';head.position.set(x,.62,s.length*.505);this.root.add(head);}
  this.tailMaterial=new THREE.MeshStandardMaterial({color:0x9e2828,emissive:0x4d0000,emissiveIntensity:.25});
  for(const x of [-s.width*.32,s.width*.32]){const light=new THREE.Mesh(new THREE.BoxGeometry(.28,.16,.06),this.tailMaterial);light.name='Taillight';light.position.set(x,.58,-s.length*.505);this.root.add(light);}
  this.wheels.forEach(w=>{if(w.userData.front){w.userData.originalRotationY=0;}});
 }
 setNight(night){this.headlightMaterial.emissiveIntensity=night?1.6:.15;this.tailMaterial.emissiveIntensity=night?.9:.25;}
 setSteering(yaw){this.steeringTarget=yaw;}
 setTargetSpeed(speed){this.targetSpeed=clamp(speed,-getVehicleConfig(this.type).reverseSpeed,this.maxSpeed);}
 brake(){this.targetSpeed=0;this.controls.brake=1;}
 setPlayerMode(value){this.playerMode=value;this.controls={throttle:0,steer:0,brake:0};this.targetSpeed=0;if(!value)this.physics.reset();}
 setPlayerInput(key,value){if(Object.hasOwn(this.controls,key))this.controls[key]=clamp(value,-1,1);}
 update(dt){this.physics.update(dt);this.audio.update(this.speed,this.controls.throttle);}
 updatePlayer(dt){this.update(dt);}
 dispose(){this.audio.dispose();this.scene.remove(this.root);this.root.traverse(o=>{o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose();});}
}
