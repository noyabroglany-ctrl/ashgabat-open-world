import * as THREE from 'three';
import {createFurniture} from './InteriorFurniture.js';
import {InteriorLighting} from './InteriorLighting.js';
const ROOM={width:14,depth:12,height:3.4};
function block(root,mat,x,y,z,sx,sy,sz,name){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);m.position.set(x,y,z);m.name=name;root.add(m);return m;}
const layouts={
 shop:[['lamp',-5,-4],['shelf',-4.8,-1,'product'],['shelf',4.8,-1,'product'],['reception',0,2,'checkout'],['chair',-2,3]],
 apartment:[['sofa',-3,-2],['table',0,-1],['bed',3.5,-2.5],['wardrobe',5,1],['kitchen',-4.5,2],['chair',-2,3]],
 office:[['reception',0,3],['desk',-3.8,-1],['computer',-3.8,-.3],['desk',3.8,-1],['computer',3.8,-.3],['table',0,-3,'meeting'],['chair',0,-2,'elevator']],
 restaurant:[['table',-3.8,-2,'sit'],['chair',-4.8,-1,'sit'],['chair',-2.8,-1,'sit'],['table',3.5,-2,'sit'],['chair',2.5,-1,'sit'],['chair',4.5,-1,'sit'],['reception',0,2,'menu'],['kitchen',5,2]],
 mall:[['shelf',-4.8,-1,'product'],['shelf',4.8,-1,'product'],['shelf',-4.8,2,'product'],['reception',0,3,'checkout'],['sofa',0,-3]],
 hotel:[['reception',0,3],['sofa',-3.5,1],['bed',3.5,-2.5],['wardrobe',5,1],['table',-2,-2],['chair',-2,-1]]
};
export function generateInterior({id,type,name,center,materials,quality='medium'}){
 const root=new THREE.Group();root.name='interior-'+id;root.position.set(center.x,0,center.z);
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
 block(doorPivot,materials.wood,.55,1.12,0,1.1,2.24,.12,'door');
 block(root,materials.glass,0,2.05,-depth/2+.14,3.2,1.65,.05,'window');
 const items=[],furnitureColliders=[];
 for(const [kind,x,z,action] of (layouts[type]??layouts.shop)){
  const obj=createFurniture(kind,materials);obj.position.set(x,0,z);root.add(obj);
  const act=action??(['chair','sofa'].includes(kind)?'sit':null);
  if(act)items.push({action:act,label:({product:'ÖNÜMI BARLA',menu:'MENÝUNY AÇ',elevator:'LIFTI ULAN',checkout:'KASSA',sit:'OTUR',meeting:'DUŞUŞYK'})[act],position:{x:center.x+x,z:center.z+z},range:2.4,data:{type:kind}});
  if(!['lamp','plant'].includes(kind))furnitureColliders.push({x:center.x+x,z:center.z+z,halfWidth:kind==='bed'?1.1:.65,halfDepth:kind==='bed'?1.5:.55});
 }
 const lighting=new InteriorLighting(root,quality);
 return {root,id,type,name,center,width,depth,height,doorPivot,items,furnitureColliders,lighting,spawn:{x:center.x,y:0,z:center.z+3.4}};
}
