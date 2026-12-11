import * as THREE from 'three';
import { ElevatorController } from './ElevatorController.js';
function panel(parent,material,x,y,z,sx,sy,sz){const mesh=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);mesh.position.set(x,y,z);mesh.castShadow=false;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
export class InteriorElevator{
 constructor(scene,center,{floorCount=3,floorHeight=3.4,localX=-5,localZ=-3}={}){
  this.controller=new ElevatorController({floorCount,floorHeight});this.floorCount=this.controller.floorCount;this.floorHeight=this.controller.floorHeight;this.worldX=center.x+localX;this.worldZ=center.z+localZ;
  this.root=new THREE.Group();this.root.name='interior-elevator-system';this.root.position.set(this.worldX,0,this.worldZ);
  this.materials={frame:new THREE.MeshStandardMaterial({color:0x8b969e,metalness:.72,roughness:.32}),wall:new THREE.MeshStandardMaterial({color:0xe5e8e9,roughness:.68}),floor:new THREE.MeshStandardMaterial({color:0x777f86,metalness:.35,roughness:.52}),door:new THREE.MeshStandardMaterial({color:0x9da8ae,metalness:.78,roughness:.26}),light:new THREE.MeshStandardMaterial({color:0xffe7ae,emissive:0xffd68a,emissiveIntensity:.55})};
  this.cabin=new THREE.Group();this.cabin.name='elevator-cabin';this.root.add(this.cabin);
  panel(this.cabin,this.materials.floor,0,.08,0,1.8,.16,1.65);panel(this.cabin,this.materials.wall,-.86,1.45,0,.08,2.75,1.65);panel(this.cabin,this.materials.wall,.86,1.45,0,.08,2.75,1.65);panel(this.cabin,this.materials.wall,0,1.45,-.78,1.8,2.75,.08);panel(this.cabin,this.materials.light,0,2.82,-.15,.8,.04,.28);
  this.cabinDoors=[panel(this.cabin,this.materials.door,-.46,1.38,.79,.88,2.58,.07),panel(this.cabin,this.materials.door,.46,1.38,.79,.88,2.58,.07)];this.landingDoors=[];
  for(let floor=0;floor<this.floorCount;floor++){const frame=new THREE.Group();frame.position.y=floor*this.floorHeight;this.root.add(frame);panel(frame,this.materials.frame,-.98,1.48,.9,.12,2.96,.18);panel(frame,this.materials.frame,.98,1.48,.9,.12,2.96,.18);panel(frame,this.materials.frame,0,2.98,.9,2.08,.12,.18);this.landingDoors.push([panel(frame,this.materials.door,-.46,1.42,.88,.88,2.72,.07),panel(frame,this.materials.door,.46,1.42,.88,.88,2.72,.07)]);}
  const shaftHeight=this.floorCount*this.floorHeight+.2;for(const x of [-1.12,1.12])panel(this.root,this.materials.frame,x,shaftHeight/2,-.94,.12,shaftHeight,.12);
  scene.add(this.root);this.update(0);
 }
 requestFloor(index,player,controller){if(!this.controller.requestFloor(index))return false;this.rider={player,controller};player.position.set(this.worldX,this.controller.positionY,this.worldZ);return true;}
 update(dt){const arrived=this.controller.update(dt);this.cabin.position.y=this.controller.positionY;const amount=this.controller.doorAmount;this.cabinDoors[0].position.x=-.46-.46*amount;this.cabinDoors[1].position.x=.46+.46*amount;this.landingDoors.forEach((doors,floor)=>{const open=floor===this.controller.currentFloor?amount:0;doors[0].position.x=-.46-.46*open;doors[1].position.x=.46+.46*open;});if(this.rider)this.rider.player.position.y=this.controller.positionY;if(arrived&&this.rider){const rider=this.rider;rider.player.position.y=arrived.arrivedFloor*this.floorHeight;this.rider=null;return {...arrived,rider};}return arrived;}
 dispose(){this.root.traverse(object=>object.geometry?.dispose?.());Object.values(this.materials).forEach(material=>material.dispose());this.root.removeFromParent();}
}
