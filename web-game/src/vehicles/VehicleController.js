import * as THREE from 'three';
const SPECS={car:{width:1.85,height:1.35,length:4.1,maxSpeed:18,color:0x536b7a},taxi:{width:1.9,height:1.4,length:4.2,maxSpeed:17,color:0xd8b33f},bus:{width:2.45,height:2.8,length:8.2,maxSpeed:12,color:0xd5d8d5},truck:{width:2.35,height:2.35,length:6.2,maxSpeed:13,color:0x8a9a9e}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export class VehicleController {
 constructor(scene,type='car',index=0,district=null){
  this.scene=scene;this.type=type;this.index=index;this.spec=SPECS[type]??SPECS.car;this.district=district;this.maxSpeed=this.spec.maxSpeed;
  this.speed=0;this.targetSpeed=0;this.steeringTarget=0;this.playerMode=false;this.controls={throttle:0,steer:0,brake:0};
  this.root=new THREE.Group();this.root.name='vehicle-'+type+'-'+index;scene.add(this.root);this.build();this.initialized=false;this.collisionRadius=this.spec.length*.48;
 }
 build(){
  const s=this.spec,paint=new THREE.MeshStandardMaterial({color:s.color,metalness:.58,roughness:.32}),glass=new THREE.MeshStandardMaterial({color:0x243e50,metalness:.2,roughness:.18}),dark=new THREE.MeshStandardMaterial({color:0x17212a,roughness:.8});
  this.headlightMaterial=new THREE.MeshStandardMaterial({color:0xfff1c2,emissive:0xffd98b,emissiveIntensity:.15});
  const body=new THREE.Mesh(new THREE.BoxGeometry(s.width,s.height*.48,s.length),paint);body.position.y=s.height*.42;this.root.add(body);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(s.width*.82,s.height*.43,s.length*(this.type==='bus'?.76:.48)),glass);cabin.position.set(0,s.height*.84,this.type==='bus'?.05:-.18);this.root.add(cabin);
  if(this.type==='bus'){
   for(let z=-s.length*.32;z<=s.length*.32;z+=1.35){const w=new THREE.Mesh(new THREE.BoxGeometry(.035,1.05,.8),paint);w.position.set(s.width*.43,1.9,z);this.root.add(w);const w2=w.clone();w2.position.x=-s.width*.43;this.root.add(w2);}
   const stripe=new THREE.Mesh(new THREE.BoxGeometry(s.width+.03,.18,s.length*.9),new THREE.MeshStandardMaterial({color:0x3f8b86}));stripe.position.y=1.1;this.root.add(stripe);
  }else if(this.type==='truck'){const cargo=new THREE.Mesh(new THREE.BoxGeometry(s.width*.94,1.25,s.length*.53),new THREE.MeshStandardMaterial({color:0x9aa8a8,roughness:.7}));cargo.position.set(0,1.6,-.85);this.root.add(cargo);}
  else{const roof=new THREE.Mesh(new THREE.BoxGeometry(s.width*.72,.12,s.length*.34),paint);roof.position.set(0,s.height*.9,-.15);this.root.add(roof);}
  this.wheels=[];for(const x of [-s.width*.48,s.width*.48])for(const z of [-s.length*.31,s.length*.31]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.18,10),dark);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.34,z);this.root.add(wheel);this.wheels.push(wheel);}
  for(const x of [-s.width*.32,s.width*.32]){const head=new THREE.Mesh(new THREE.BoxGeometry(.34,.18,.06),this.headlightMaterial);head.position.set(x,.62,s.length*.505);this.root.add(head);}
  this.tailMaterial=new THREE.MeshStandardMaterial({color:0x9e2828,emissive:0x4d0000,emissiveIntensity:.25});
  for(const x of [-s.width*.32,s.width*.32]){const light=new THREE.Mesh(new THREE.BoxGeometry(.28,.16,.06),this.tailMaterial);light.position.set(x,.58,-s.length*.505);this.root.add(light);}
 }
 setNight(night){this.headlightMaterial.emissiveIntensity=night?1.6:.15;this.tailMaterial.emissiveIntensity=night?.9:.25;}
 setSteering(yaw){this.steeringTarget=yaw;}
 setTargetSpeed(speed){this.targetSpeed=clamp(speed,0,this.maxSpeed);}
 brake(){this.targetSpeed=0;}
 setPlayerMode(value){this.playerMode=value;this.controls={throttle:0,steer:0,brake:0};this.targetSpeed=0;}
 setPlayerInput(key,value){if(Object.hasOwn(this.controls,key))this.controls[key]=value;}
 update(dt){
  const step=Math.min(dt,.04),previous=this.root.position.clone();
  if(!this.playerMode){const accel=this.targetSpeed>this.speed?4.5:8.5;this.speed+=clamp(this.targetSpeed-this.speed,-accel*step,accel*step);const delta=angleDelta(this.steeringTarget,this.root.rotation.y);this.root.rotation.y+=clamp(delta,-1.2*step,1.2*step);}
  else{const desired=this.controls.brake?0:this.controls.throttle*this.maxSpeed,accel=this.controls.brake?13:5.5;this.speed+=clamp(desired-this.speed,-accel*step,accel*step);this.root.rotation.y+=this.controls.steer*1.15*step*(.25+Math.min(1,Math.abs(this.speed)/5));}
  if(Math.abs(this.speed)<.025)this.speed=0;
  const forward=new THREE.Vector3(Math.sin(this.root.rotation.y),0,Math.cos(this.root.rotation.y));this.root.position.addScaledVector(forward,this.speed*step);
  this.root.position.x=clamp(this.root.position.x,-242,242);this.root.position.z=clamp(this.root.position.z,-242,242);
  if(this.district?.collides(this.root.position,Math.min(1.1,this.spec.width*.55))){this.root.position.copy(previous);this.speed=0;this.targetSpeed=0;}
  this.wheels.forEach(w=>w.rotation.x+=this.speed*step*2.2);
 }
 updatePlayer(dt){this.update(dt);}
 dispose(){this.scene.remove(this.root);this.root.traverse(o=>{o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose();});}
}
