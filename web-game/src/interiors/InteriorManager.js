import * as THREE from 'three';
import {InteriorFactory} from './InteriorFactory.js';
import {InteriorLoader} from './InteriorLoader.js';
import {InteriorCollision} from './InteriorCollision.js';

const TYPES=[
 {type:'shop',name:'Ýerli dükan'},
 {type:'apartment',name:'Ýaşaýyş öýi'},
 {type:'office',name:'Ofis merkezi'},
 {type:'restaurant',name:'Restoran'},
 {type:'mall',name:'Söwda merkezi'},
 {type:'hotel',name:'Myhmanhana'}
];
export class InteriorManager{
 constructor(scene,uiRoot,{quality='medium'}={}){
  this.scene=scene;this.uiRoot=uiRoot;this.quality=quality;this.factory=new InteriorFactory(quality);this.loader=new InteriorLoader();
  this.buildings=[];this.active=null;this.savedExteriorPosition=null;this.savedExteriorDistrict=null;this.savedYaw=0;this.panel=null;this.daylight=1;
  this.portalMaterial=new THREE.MeshStandardMaterial({color:0xe3c47c,emissive:0x8d5f22,emissiveIntensity:.5,roughness:.4});
 }
 registerBuildings(records=[]){
  if(!records.length)return [];
  const indices=[0,5,15,25,35,45].map(i=>Math.min(i,records.length-1));
  this.buildings=[...new Set(indices)].map((index,i)=>{
   const record=records[index],spec=TYPES[i],entry=record.entry??{x:record.x,z:record.z+record.depth/2+2.5};
   const marker=new THREE.Group();marker.position.set(entry.x,0,entry.z);
   const frame=new THREE.Mesh(new THREE.TorusGeometry(1.05,.12,6,20),this.portalMaterial);frame.position.y=1.35;marker.add(frame);
   const sign=new THREE.Mesh(new THREE.BoxGeometry(1.7,.35,.1),this.portalMaterial);sign.position.set(0,2.65,0);marker.add(sign);this.scene.add(marker);
   return {id:'building-'+index,...spec,record,entry,marker,index:i};
  });
  return this.buildings;
 }
 nearestBuilding(position,range=4.2){
  let best=null,distance=range;
  for(const b of this.buildings){const d=Math.hypot(position.x-b.entry.x,position.z-b.entry.z);if(d<distance){best=b;distance=d;}}
  return best;
 }
 getExteriorInteraction(position){
  if(this.active)return null;const b=this.nearestBuilding(position);if(!b)return null;
  return {position:b.entry,label:b.type==='apartment'?'ÖÝE GIR':'BINA GIR',range:4.2,
   activate:(player,controller,camera)=>this.enter(b,player,controller,camera)};
 }
 enter(building,player,controller,camera={}){
  if(this.active||!building)return false;
  const center={x:1200+building.index*24,z:1200};
  const room=this.loader.createProcedural({id:building.id,type:building.type,name:building.name,center,materials:this.factory.materials,quality:this.quality});
  this.scene.add(room.root);this.savedExteriorPosition=player.position.clone();this.savedExteriorDistrict=controller.district;this.savedYaw=camera.yaw?.()??0;
  this.active={...room,building,doorOpen:false};
  player.position.set(room.spawn.x,0,center.z+1.8);
  controller.district=new InteriorCollision(center,room.width,room.depth,room.furnitureColliders);
  controller.movementBounds={minX:center.x-room.width/2+.7,maxX:center.x+room.width/2-.7,minZ:center.z-room.depth/2+.7,maxZ:center.z+room.depth/2-.7};
  camera.setYaw?.(0);camera.setPitch?.(.12);
  return building.name+' içine girdiňiz.';
 }
 getInteriorInteraction(position){
  if(!this.active)return null;const c=this.active.center;
  const options=[
   {action:'exit',label:'DAŞARY ÇYK',position:{x:c.x,z:c.z+4.55},range:1.6},
   {action:'door',label:'GAPYNY AÇ / ÝAP',position:{x:c.x+2.15,z:c.z+4.95},range:1.6},
   ...this.active.items
  ];
  let best=null,distance=Infinity;
  for(const item of options){const d=Math.hypot(position.x-item.position.x,position.z-item.position.z);if(d<(item.range??2.4)&&d<distance){best=item;distance=d;}}
  return best;
 }
 activate(item,player,controller,camera={}){
  if(!item||!this.active)return false;
  if(item.action==='exit')return this.exit(player,controller,camera);
  if(item.action==='door'){this.active.doorOpen=!this.active.doorOpen;this.active.doorPivot.rotation.y=this.active.doorOpen?-1.15:0;return this.active.doorOpen?'Içerki gapy açyldy.':'Içerki gapy ýapyldy.';}
  if(item.action==='product'||item.action==='checkout'){this.showPanel('Dükan','Demonstrasion önüm: gündelik harytlar. Hakyky töleg ulgamy birikdirilmedi.');return 'Önüm maglumatlary açyldy.';}
  if(item.action==='menu'){this.showPanel('Restoran menýusy','Çorba · 25 TMT\nPalaw · 45 TMT\nÇaý · 8 TMT\nBu diňe oýun içindäki demonstrasion menýu.');return 'Restoran menýusy açyldy.';}
  if(item.action==='elevator'){this.showPanel('Lift','1-nji gat · 2-nji gat · 3-nji gat\nGat saýlaýyş başlangyç demonstrasiýasydyr.');return 'Lift paneli açyldy.';}
  if(item.action==='sit'){player.position.set(item.position.x,0,item.position.z+.5);return 'Oturgyçda oturdyňyz.';}
  if(item.action==='meeting'){this.showPanel('Duşuşyk otagy','Duşuşyk otagy ulanmaga taýýar.');return 'Duşuşyk otagy açyldy.';}
  return 'Bu hereket ýerine ýetirildi.';
 }
 exit(player,controller,camera={}){
  if(!this.active)return false;const outside=this.savedExteriorPosition;
  this.loader.dispose(this.active.root);this.active=null;player.position.copy(outside);
  controller.district=this.savedExteriorDistrict;controller.movementBounds=null;
  camera.setYaw?.(this.savedYaw);camera.setPitch?.(.24);
  this.savedExteriorPosition=null;this.savedExteriorDistrict=null;this.hidePanel();
  return 'Binadan daşary çykdyňyz.';
 }
 showPanel(title,body){
  this.hidePanel();const panel=document.createElement('div');panel.className='interior-panel';
  const heading=document.createElement('strong');heading.textContent=title;
  const content=document.createElement('p');content.textContent=body;
  const close=document.createElement('button');close.textContent='ÝAP';close.addEventListener('click',()=>this.hidePanel());
  panel.append(heading,content,close);this.uiRoot.append(panel);this.panel=panel;
 }
 hidePanel(){this.panel?.remove();this.panel=null;}
 setDaylight(value){this.daylight=value;this.active?.lighting.setDaylight(value);}
 setQuality(level){this.quality=level;this.factory.setQuality(level);if(this.active)this.active.lighting.setDaylight(this.daylight);}
 dispose(){if(this.active)this.loader.dispose(this.active.root);this.hidePanel();this.factory.dispose();this.portalMaterial.dispose();for(const b of this.buildings)b.marker.removeFromParent();}
}
