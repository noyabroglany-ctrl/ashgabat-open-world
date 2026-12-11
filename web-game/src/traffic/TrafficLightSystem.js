import * as THREE from 'three';
const ROADS=[-200,-100,0,100,200];
export class TrafficLightSystem {
 constructor(scene){this.scene=scene;this.elapsed=0;this.phaseSeconds=15;this.phase='northSouth';this.phaseDirection='northSouth';this.groups=[];this.build();}
 build(){const poleMat=new THREE.MeshStandardMaterial({color:0x303b43,metalness:.6,roughness:.5});this.redMat=new THREE.MeshStandardMaterial({color:0xff3333,emissive:0x8a0000,emissiveIntensity:1.8});this.yellowMat=new THREE.MeshStandardMaterial({color:0xffd43b,emissive:0x8a6500,emissiveIntensity:.15});this.greenMat=new THREE.MeshStandardMaterial({color:0x36e879,emissive:0x006b27,emissiveIntensity:.15});
  for(const x of ROADS)for(const z of ROADS){const group=new THREE.Group();group.position.set(x+8.7,0,z+8.7);this.scene.add(group);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,4.8,6),poleMat);pole.position.y=2.4;group.add(pole);const housing=new THREE.Mesh(new THREE.BoxGeometry(.55,1.45,.35),poleMat);housing.position.set(0,4.35,0);group.add(housing);const lamps=[];for(let i=0;i<3;i++){const bulb=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),[this.redMat,this.yellowMat,this.greenMat][i]);bulb.position.set(0,4.82-i*.47,.2);group.add(bulb);lamps.push(bulb);}this.groups.push({x,z,lamps,group});}this.applyPhase();}
 applyPhase(){for(const signal of this.groups){signal.lamps[0].material=this.redMat;signal.lamps[1].material=this.yellowMat;signal.lamps[2].material=this.greenMat;signal.lamps.forEach((lamp,i)=>{lamp.visible=(i===0&&this.phase!=='green')||(i===1&&this.phase==='yellow')||(i===2&&this.phase==='green');});}}
 update(dt){this.elapsed+=dt;const cycle=this.elapsed%(this.phaseSeconds*3),next=cycle<this.phaseSeconds?'northSouth':cycle<this.phaseSeconds*2?'yellow':'eastWest',phase=next==='yellow'?'yellow':'green',direction=next==='yellow'?(cycle<this.phaseSeconds*1.5?'northSouth':'eastWest'):next;if(phase!==this.phase||direction!==this.phaseDirection){this.phase=phase;this.phaseDirection=direction;this.applyPhase();}}
 isGreen(direction){return this.phase==='green'&&this.phaseDirection===direction;}
 isPedestrianGreen(){return this.phase==='yellow';}
 getSignalAt(x,z){let best=null,distance=Infinity;for(const item of this.groups){const d=Math.hypot(item.x-x,item.z-z);if(d<distance){distance=d;best=item;}}return distance<12?best:null;}
}
