import * as THREE from 'three';
import {createFurniture} from './InteriorFurniture.js';
import {InteriorLighting} from './InteriorLighting.js';
import {createInteriorNPCs} from './InteriorNPCs.js';
const ROOM={width:14,depth:12,height:3.4};
function block(root,mat,x,y,z,sx,sy,sz,name){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);m.position.set(x,y,z);m.name=name;m.castShadow=true;m.receiveShadow=true;root.add(m);return m;}
const layouts={
 shop:[['lamp',-5,-4],['shelf',-4.8,-1,'product'],['shelf',4.8,-1,'product'],['reception',0,2,'checkout'],['chair',-3,2.7,'sit']],
 apartment:[['sofa',-3,1.8],['table',-1.6,2.0],['bed',4,-3.5],['wardrobe',5,-1.2],['kitchen',-4.8,-2.5],['chair',-4.5,3.7,'sit'],['bathroom',4.5,2.8]],
 office:[['reception',0,3,'checkout'],['desk',-3.8,-2],['computer',-3.8,-1.3],['desk',3.8,-2],['computer',3.8,-1.3],['table',0,-3,'meeting'],['chair',-1,-2,'sit'],['elevator',-5,-3,'elevator']],
 restaurant:[['table',-3.8,-2],['chair',-4.8,-.9,'sit'],['chair',-2.8,-.9,'sit'],['table',3.5,-2],['chair',2.5,-.9,'sit'],['chair',4.5,-.9,'sit'],['reception',0,2,'menu'],['kitchen',5,2]],
 mall:[['shelf',-4.8,-1,'product'],['shelf',4.8,-1,'product'],['shelf',-4.8,2,'product'],['reception',0,3,'checkout'],['sofa',0,-3],['chair',-1,-3,'sit']],
 hotel:[['reception',0,3,'checkout'],['sofa',-3.5,1],['bed',3.5,-2.5],['wardrobe',5,1],['table',-2,-2],['chair',-2,-1,'sit'],['elevator',-5,-3,'elevator']]
};
function addApartmentPartitions(root,materials,colliders,items,center){
 const t=.16,h=2.8,doors=[];
 const wall=(x,z,w,d)=>{block(root,materials.wall,x,h/2,z,w,h,d,'apartment-partition');colliders.push({x:center.x+x,z:center.z+z,halfWidth:w/2,halfDepth:d/2});};
 wall(-4.05,0,5.9,t);wall(4.05,0,5.9,t);
 wall(1.5,-4.8,t,2.2);wall(1.5,-1.3,t,2.2);
 wall(1.5,1.3,t,2.2);wall(1.5,4.8,t,2.2);
 const addDoor=(x,z,vertical,label,ix,iz)=>{
  const pivot=new THREE.Group();pivot.position.set(x,0,z);root.add(pivot);
  const panel=block(pivot,materials.wood,vertical?0:.9,1.1,vertical?.75:0,vertical?.1:1.8,2.2,vertical?1.5:.1,'apartment-room-door');
  const door={pivot,panel,open:false};doors.push(door);
  items.push({action:'internalDoor',doorIndex:doors.length-1,label,position:{x:center.x+ix,z:center.z+iz},range:2.1});
 };
 addDoor(-.9,0,false,'LIVING — GAPY',0,1.0);
 addDoor(1.5,-3.8,true,'ÝATYLÝAN OTAG — GAPY',2.4,-3.05);
 addDoor(1.5,2.3,true,'HAMMAM — GAPY',2.4,3.05);
 return doors;
}
export function generateInterior({id,type,name,center,materials,quality='medium',floorIndex=0}){
 const root=new THREE.Group();root.name='interior-'+id+'-floor-'+floorIndex;root.position.set(center.x,floorIndex*ROOM.height,center.z);
 const {width,depth,height}=ROOM;
 block(root,materials.floor,0,-.12,0,width,.24,depth,'floor');
 block(root,materials.ceiling,0,height,0,width,.18,depth,'ceiling');
 block(root,materials.wall,-width/2,height/2,0,.22,height,depth,'left-wall');
 block(root,materials.wall,width/2,height/2,0,.22,height,depth,'right-wall');
 block(root,materials.wall,0,height/2,-depth/2,width,height,.22,'back-wall');
 block(root,materials.wall,-4.6,height/2,depth/2,4.8,height,.22,'front-left');
 block(root,materials.wall,4.6,height/2,depth/2,4.8,height,.22,'front-right');
 block(root,materials.wall,0,height-.35,depth/2,2.4,.7,.22,'front-header');
 const doorPivot=new THREE.Group();doorPivot.position.set(-1.05,0,depth/2-.08);root.add(doorPivot);
 block(doorPivot,materials.wood,.55,1.12,0,1.1,2.24,.12,'entrance-door');
 block(root,materials.glass,0,2.05,-depth/2+.14,3.2,1.65,.05,'window');
 const items=[],furnitureColliders=[];let internalDoors=[];
 if(type==='apartment')internalDoors=addApartmentPartitions(root,materials,furnitureColliders,items,center);
 for(const [kind,x,z,action] of (layouts[type]??layouts.shop)){
  const obj=kind==='elevator'?null:createFurniture(kind,materials);if(obj){obj.position.set(x,0,z);root.add(obj);}
  obj?.updateMatrixWorld(true);
  const act=action??(['chair','sofa'].includes(kind)?'sit':null);
  const seatOffset=kind==='sofa'?1.05:kind==='chair'?.72:0;
  if(act)items.push({action:act,label:({product:'ÖNÜMI BARLA',menu:'MENÝUNY AÇ',elevator:'LIFTI ULAN',checkout:'KASSA',sit:'OTUR',meeting:'DUŞUŞYK'})[act],position:{x:center.x+x,z:center.z+z},seatPosition:{x:center.x+x,z:center.z+z+seatOffset},range:2.4,data:{type:kind}});
  if(obj&&!['lamp','plant','elevator'].includes(kind)){
   const box=new THREE.Box3().setFromObject(obj);
   furnitureColliders.push({x:center.x+x,z:center.z+z,halfWidth:Math.max(.38,(box.max.x-box.min.x)*.43),halfDepth:Math.max(.32,(box.max.z-box.min.z)*.43)});
  }
 }
 const lighting=new InteriorLighting(root,quality),npcs=createInteriorNPCs(root,type,materials);
 npcs.forEach((npc)=>items.push({action:'talk',label:'GEPLENIŞ',position:{x:center.x+npc.position.x,z:center.z+npc.position.z},npc,range:2.5}));
 return {root,id,type,name,center,width,depth,height,doorPivot,internalDoors,items,furnitureColliders,lighting,npcs,spawn:{x:center.x-1.8,y:floorIndex*height,z:center.z+4.2},floorIndex};
}
