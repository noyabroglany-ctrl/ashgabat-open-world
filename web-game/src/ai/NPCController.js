import * as THREE from 'three';
const STATES=Object.freeze(['idle','walking','running','waiting','sitting','talking','turning','looking']);
const pick=(a,b)=>a+Math.random()*(b-a);
export class NPCController {
 constructor(scene,route,index,materials){this.scene=scene;this.route=route;this.index=index;this.materials=materials;this.root=new THREE.Group();this.root.name='NPC-'+index;scene.add(this.root);this.speed=pick(.75,1.35);this.targetIndex=index%Math.max(1,route.length);this.state='walking';this.stateTime=pick(0,3);this.active=true;this.phase=pick(0,Math.PI*2);this.buildModel();const start=route[this.targetIndex]??{x:0,z:0};this.root.position.set(start.x,0,start.z);}
 buildModel(){const skin=new THREE.MeshStandardMaterial({color:[0xc99570,0xb98261,0xd4a17b,0x986d52][this.index%4],roughness:.9}),shirt=this.materials[this.index%this.materials.length];this.torso=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.55,3,6),shirt);this.torso.position.y=1.05;this.root.add(this.torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.17,8,7),skin);head.position.y=1.55;this.root.add(head);this.leftArm=new THREE.Group();this.rightArm=new THREE.Group();for(const [arm,x] of [[this.leftArm,-.29],[this.rightArm,.29]]){const limb=new THREE.Mesh(new THREE.CapsuleGeometry(.065,.38,2,5),shirt);limb.position.y=-.22;arm.position.set(x,1.25,0);arm.add(limb);this.root.add(arm);}this.leftLeg=new THREE.Group();this.rightLeg=new THREE.Group();const pants=new THREE.MeshStandardMaterial({color:0x354352,roughness:1});for(const [leg,x] of [[this.leftLeg,-.105],[this.rightLeg,.105]]){const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.42,2,5),pants);mesh.position.y=-.28;leg.position.set(x,.62,0);leg.add(mesh);this.root.add(leg);}}
 setState(state,duration=0){if(!STATES.includes(state))return false;this.state=state;this.stateTime=duration;return true;}
 update(dt,navigation,trafficLights,playerPosition,timeSeconds){
  if(!this.active)return;const distance=Math.hypot(this.root.position.x-playerPosition.x,this.root.position.z-playerPosition.z);if(distance>105){this.root.visible=false;return;}this.root.visible=true;this.stateTime-=dt;
  if(this.state==='talking'){if(this.stateTime>0){this.animatePose(timeSeconds);return;}this.setState('walking');}
  if(this.state==='running'&&this.stateTime<=0)this.setState('walking');
  if(this.state==='waiting'&&this.stateTime>0){this.animatePose(timeSeconds);return;}if(this.state==='waiting'&&this.stateTime<=0)this.setState('walking');
  if(['sitting','looking','idle'].includes(this.state)){if(this.stateTime<=0)this.setState('walking',2);this.animatePose(timeSeconds);return;}
  const target=this.route[this.targetIndex];if(!target){this.setState('idle',1);return;}const dx=target.x-this.root.position.x,dz=target.z-this.root.position.z,distanceToTarget=Math.hypot(dx,dz);
  if(distanceToTarget<1.1){this.targetIndex=(this.targetIndex+1)%this.route.length;if(Math.random()<.18)this.setState(Math.random()<.5?'looking':'idle',pick(1,3));else if(Math.random()<.12)this.setState('running',pick(.7,1.4));}
  else{const pace=this.state==='running'?1.5:1,next={x:this.root.position.x+dx/distanceToTarget*this.speed*pace*dt,y:0,z:this.root.position.z+dz/distanceToTarget*this.speed*pace*dt};
   if(navigation.isCrossing(next)&&!navigation.canCross(next,trafficLights))this.setState('waiting',.25);
   else if(navigation.isBuildingBlocked(next)){this.targetIndex=(this.targetIndex+1)%this.route.length;this.setState('turning',.25);}
   else{if(this.state!=='running')this.setState('walking');this.root.position.x=next.x;this.root.position.z=next.z;this.root.rotation.y=Math.atan2(dx,dz);}
  }
  this.animatePose(timeSeconds);
 }
 animatePose(t){const moving=this.state==='walking'||this.state==='running',swing=moving?Math.sin(t*(this.state==='running'?10:7)+this.phase)*.48:0;this.leftLeg.rotation.x=swing;this.rightLeg.rotation.x=-swing;this.leftArm.rotation.x=-swing*.75;this.rightArm.rotation.x=swing*.75;this.torso.rotation.x=this.state==='sitting'?.42:0;if(this.state==='sitting'){this.leftLeg.rotation.x=-1.05;this.rightLeg.rotation.x=-1.05;this.leftArm.rotation.x=-.25;this.rightArm.rotation.x=-.25;}this.root.position.y=this.state==='waiting'?0:Math.abs(swing)*.035;}
 talk(){this.setState('talking',3.5);return 'Salam! Aşgabat şäherine hoş geldiňiz.';}
 dispose(){this.scene.remove(this.root);}
}
