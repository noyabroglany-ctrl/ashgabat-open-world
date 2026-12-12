import * as THREE from 'three';
import {InteriorFactory} from './InteriorFactory.js';
import {InteriorLoader} from './InteriorLoader.js';
import {InteriorCollision} from './InteriorCollision.js';
import {InteriorElevator} from './InteriorElevator.js';
import {updateInteriorNPCs,upgradeInteriorNPCs,disposeInteriorNPCs,setInteriorNPCState} from './InteriorNPCs.js';
const TYPES=[
 {type:'shop',name:'Ýerli dükan',match:r=>r.type==='shop'},
 {type:'apartment',name:'Ýaşaýyş öýi',match:r=>r.type==='residential'||r.type==='house'},
 {type:'office',name:'Ofis merkezi',match:r=>r.type==='office'},
 {type:'restaurant',name:'Restoran',match:r=>r.type==='cafe'},
 {type:'restaurant',name:'Şäher kafesi',match:r=>r.type==='cafe'},
 {type:'restaurant',name:'Naharly kafe',match:r=>r.type==='cafe'},
 {type:'mall',name:'Söwda merkezi',match:r=>r.type==='mall'},
 {type:'hotel',name:'Myhmanhana',match:r=>r.type==='residential'&&r.floors>=8}
];
export class InteriorManager{
 constructor(scene,uiRoot,{quality='medium'}={}){
  this.scene=scene;this.uiRoot=uiRoot;this.quality=quality;this.factory=new InteriorFactory(quality);this.loader=new InteriorLoader();
  this.buildings=[];this.active=null;this.savedExteriorPosition=null;this.savedExteriorDistrict=null;this.savedYaw=0;this.panel=null;this.dialogueSystem=null;this.daylight=1;this.elapsed=0;this.cart=[];
  this.portalMaterial=new THREE.MeshStandardMaterial({color:0xe3c47c,emissive:0x8d5f22,emissiveIntensity:.5,roughness:.4});
 }
 setDialogueSystem(system){this.dialogueSystem=system;}
 registerBuildings(records=[]){
  if(!records.length)return [];
  const used=new Set(),selected=[];
  for(const spec of TYPES){
   let index=records.findIndex((r,i)=>!used.has(i)&&spec.match(r));
   if(index<0)index=records.findIndex((r,i)=>!used.has(i));
   if(index<0)break;used.add(index);selected.push({record:records[index],recordIndex:index,spec});
  }
  this.buildings=selected.map(({record,recordIndex,spec},index)=>{
   const entry=record.entry??{x:record.x,z:record.z+record.depth/2+2.5};
   const marker=new THREE.Group();marker.position.set(entry.x,0,entry.z);
   const frame=new THREE.Mesh(new THREE.TorusGeometry(1.05,.12,6,20),this.portalMaterial);frame.position.y=1.35;marker.add(frame);
   const sign=new THREE.Mesh(new THREE.BoxGeometry(1.7,.35,.1),this.portalMaterial);sign.position.set(0,2.65,0);marker.add(sign);this.scene.add(marker);
   return {id:'building-'+recordIndex,...spec,record,entry,marker,index,recordIndex};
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
  return {position:b.entry,label:b.type==='apartment'?'ÖÝE GIR':b.type==='restaurant'?'RESTORANA GIR':'BINA GIR',range:4.2,activate:(player,controller,camera)=>this.enter(b,player,controller,camera)};
 }
 enter(building,player,controller,camera={}){
  if(this.active||!building)return false;
  const center={x:1200+building.index*24,z:1200};
  const room=this.loader.createProcedural({id:building.id,type:building.type,name:building.name,center,materials:this.factory.materials,quality:this.quality});
  this.scene.add(room.root);this.savedExteriorPosition=player.position.clone();this.savedExteriorDistrict=controller.district;this.savedYaw=camera.yaw?.()??0;
  const floorCount=Math.max(1,Math.min(3,building.record.floors??3));
  const elevator=['office','hotel'].includes(building.type)?new InteriorElevator(this.scene,center,{floorCount,floorHeight:room.height}):null;
  this.active={...room,building,floorRooms:[room],floorIndex:0,doorOpen:false,elevator};
  this.attachInteriorAsset(room);
  const activeRoom=this.active;
  this.loader.loadCharacterTemplate().then(gltf=>{if(this.active===activeRoom)upgradeInteriorNPCs(activeRoom.npcs,gltf,this.quality);}).catch(error=>console.warn('[InteriorManager] Interior NPC GLB unavailable; procedural fallback retained.',error));
  player.position.set(room.spawn.x,0,room.spawn.z);controller.floorY=0;
  controller.district=new InteriorCollision(center,room.width,room.depth,room.furnitureColliders);
  controller.movementBounds={minX:center.x-room.width/2+.7,maxX:center.x+room.width/2-.7,minZ:center.z-room.depth/2+.7,maxZ:center.z+room.depth/2-.7};
  camera.setYaw?.(0);camera.setPitch?.(.12);this.cart.length=0;
  return building.name+' içine girdiňiz.';
 }
 getInteriorInteraction(position){
  if(!this.active)return null;const c=this.active.center,options=[...this.active.items];
  if(this.active.floorIndex===0){
   options.push({action:'door',label:this.active.doorOpen?'GAPYNY ÝAP':'GAPYNY AÇ',position:{x:c.x-2.65,z:c.z+4.15},range:1.9});
   if(this.active.doorOpen)options.push({action:'exit',label:'DAŞARY ÇYK',position:{x:c.x-1.05,z:c.z+5.05},range:1.55});
  }
  let best=null,distance=Infinity;
  for(const item of options){const d=Math.hypot(position.x-item.position.x,position.z-item.position.z);if(d<(item.range??2.4)&&d<distance){best=item;distance=d;}}
  return best;
 }
 activate(item,player,controller,camera={}){
  if(!item||!this.active)return false;
  if(item.action==='exit'){
   if(this.active.floorIndex!==0||!this.active.doorOpen)return 'Ilki giriş gapysyny açyň.';
   return this.exit(player,controller,camera);
  }
  if(item.action==='door'){this.active.doorOpen=!this.active.doorOpen;this.active.doorPivot.rotation.y=this.active.doorOpen?-1.15:0;return this.active.doorOpen?'Giriş gapysy açyldy.':'Giriş gapysy ýapyldy.';}
  if(item.action==='internalDoor'){const door=this.active.internalDoors?.[item.doorIndex];if(!door)return false;door.open=!door.open;door.pivot.rotation.y=door.open?-1.15:0;return door.open?'Otagyň gapysy açyldy.':'Otagyň gapysy ýapyldy.';}
  if(item.action==='talk'){setInteriorNPCState(item.npc,'talk');const dialogue=this.dialogueSystem?.open(item.npc,'general');if(!dialogue)this.showPanel('GEPLENIŞ',({shopkeeper:'Harytlar bilen kömek edip bilerin.',worker:'Sargytlaryňyz taýýar.',customer:'Salam! Şäher nähili?',receptionist:'Hoş geldiňiz. Size nähili kömek edip bilerin?',staff:'Işler kadaly dowam edýär.'})[item.npc?.userData?.role]??'Salam!');return 'NPC bilen gepleşdiňiz.';}
  if(item.action==='product'){this.showShopPanel();return 'Dükan önümleri açyldy.';}
  if(item.action==='checkout'){this.showCheckoutPanel();return 'Kassa açyldy.';}
  if(item.action==='menu'){this.showRestaurantMenu(camera.economy,camera.survival,camera.onPurchase);return 'Restoran menýusy açyldy.';}
  if(item.action==='elevator'){this.showElevatorPanel(player,controller);return 'Liftde gat saýlaň.';}
  if(item.action==='sit'){const p=item.seatPosition??item.position;player.position.set(p.x,controller.floorY??0,p.z);player.rotation.y=Math.PI;return 'Oturgyçda oturdyňyz.';}
  if(item.action==='meeting'){this.showPanel('Duşuşyk otagy','Duşuşyk otagy ulanmaga taýýar.');return 'Duşuşyk otagy açyldy.';}
  return 'Bu hereket ýerine ýetirildi.';
 }
 switchFloor(index,player,controller){
  if(!this.active||!['office','hotel'].includes(this.active.building.type))return false;
  const count=Math.max(1,Math.min(3,this.active.building.record.floors??3)),floor=Math.max(0,Math.min(count-1,Math.floor(index)));
  let room=this.active.floorRooms[floor];
  if(!room){
   room=this.loader.createProcedural({id:this.active.building.id,type:this.active.building.type,name:this.active.building.name,center:this.active.center,materials:this.factory.materials,quality:this.quality,floorIndex:floor});
   room.lighting.setDaylight(this.daylight);this.scene.add(room.root);this.active.floorRooms[floor]=room;
  }
  this.active.floorRooms.forEach((r,i)=>{r.root.visible=i===floor;});
  room.doorPivot.rotation.y=this.active.doorOpen&&floor===0?-1.15:0;
  const persistent={building:this.active.building,floorRooms:this.active.floorRooms,floorIndex:floor,doorOpen:this.active.doorOpen,elevator:this.active.elevator};
  Object.assign(this.active,room,persistent);controller.floorY=floor*room.height;player.position.y=controller.floorY;
  this.hidePanel();return (floor+1)+'-nji gata çykdyňyz.';
 }
 get isRidingElevator(){return Boolean(this.active?.elevator?.rider);}
 requestElevatorFloor(index,player,controller){if(!this.active?.elevator)return 'Lift elýeterli däl.';if(index===this.active.floorIndex)return 'Siz eýýäm şu gatda.';if(!this.active.elevator.requestFloor(index,player,controller))return 'Lift häzir ulanylýar ýa-da gat nädogry.';this.hidePanel();return (index+1)+'-nji gata lift bilen barýarsyňyz.';}
 showElevatorPanel(player,controller){
  this.hidePanel();const panel=document.createElement('div');panel.className='interior-panel';
  const heading=document.createElement('strong');heading.textContent='LIFT — GAT SAÝLA';panel.append(heading);
  const count=Math.max(1,Math.min(3,this.active.building.record.floors??3));
  for(let i=0;i<count;i++){const button=document.createElement('button');button.className='floor-button';button.textContent=(i+1)+'-nji gat';button.addEventListener('click',()=>{const result=this.requestElevatorFloor(i,player,controller);const message=document.querySelector('#message');if(message)message.textContent=result;});panel.append(button);}
  const close=document.createElement('button');close.textContent='ÝAP';close.addEventListener('click',()=>this.hidePanel());panel.append(close);this.uiRoot.append(panel);this.panel=panel;
 }
 attachInteriorAsset(room){
  this.loader.loadInteriorAsset(room.type).then(gltf=>{
   if(!this.active?.floorRooms.includes(room))return;
   const asset=gltf.scene.clone(true);asset.name='interior-glb-pack-'+room.type;
   asset.traverse(object=>{if(!object.isMesh)return;object.userData.sharedAssetGeometry=true;object.castShadow=false;object.receiveShadow=false;});
   room.root.children.filter(child=>child.name.startsWith('furniture-')).forEach(child=>{child.visible=false;});
   room.root.add(asset);room.assetRoot=asset;
  }).catch(error=>console.warn('[InteriorManager] GLB furniture pack unavailable; procedural furniture retained.',error));
 }
 showShopPanel(){
  this.hidePanel();const panel=document.createElement('div');panel.className='interior-panel';
  const heading=document.createElement('strong');heading.textContent='DÜKAN — ÖNÜMLER';
  const content=document.createElement('p');content.textContent='Demonstrasion harytlar. Hakyky töleg ýok.';panel.append(heading,content);
  [['Çörek',5],['Suw',3],['Miwe',12],['Çaý',8]].forEach(([name,price])=>{const button=document.createElement('button');button.className='floor-button';button.textContent=name+' · '+price+' TMT';button.addEventListener('click',()=>{this.cart.push({name,price});button.textContent=name+' SEBEDÄ GOŞULDY';});panel.append(button);});
  const close=document.createElement('button');close.textContent='ÝAP';close.addEventListener('click',()=>this.hidePanel());panel.append(close);this.uiRoot.append(panel);this.panel=panel;
 }
 showRestaurantMenu(economy,survival,onPurchase=()=>{}){
  this.hidePanel();const panel=document.createElement('div');panel.className='interior-panel';
  const heading=document.createElement('strong');heading.textContent='RESTORAN — MENÝU';
  const balance=document.createElement('p');const refreshBalance=()=>{balance.textContent='BALANS: '+(economy?.balance??0)+' TMT';};
  panel.append(heading,balance);refreshBalance();
  const menu=[
   {name:'Çorba',price:25,kind:'meal',amount:18,description:'Açlygy +18'},
   {name:'Palaw',price:45,kind:'meal',amount:38,description:'Açlygy +38'},
   {name:'Çaý',price:8,kind:'drink',amount:22,description:'Suw derejesi +22'},
   {name:'Suw',price:5,kind:'drink',amount:45,description:'Suw derejesi +45'}
  ];
  for(const item of menu){
   const button=document.createElement('button');button.className='floor-button';
   button.textContent=item.name+' · '+item.price+' TMT ('+item.description+')';
   button.addEventListener('click',()=>{
    if(!economy||!survival||economy.balance<item.price){const message=document.querySelector('#message');if(message)message.textContent='Balans ýeterlik däl.';return;}
    const consumed=item.kind==='meal'?survival.consumeMeal(item.amount):survival.consumeWater(item.amount);
    if(!consumed){const message=document.querySelector('#message');if(message)message.textContent='Görkeziji doly. Bu önümi häzir ulanmak gerek däl.';return;}
    economy.balance-=item.price;refreshBalance();onPurchase({name:item.name,price:item.price});
    const message=document.querySelector('#message');if(message)message.textContent=item.name+' kabul edildi. Görkeziji dikeldildi.';
   });
   panel.append(button);
  }
  const close=document.createElement('button');close.textContent='ÝAP';close.addEventListener('click',()=>this.hidePanel());panel.append(close);this.uiRoot.append(panel);this.panel=panel;
 }
 showCheckoutPanel(){
  const cart=this.cart??[],total=cart.reduce((sum,item)=>sum+item.price,0);
  this.showPanel('KASSA',cart.length?cart.map(item=>item.name+' · '+item.price+' TMT').join('\n')+'\nJemi: '+total+' TMT\nDiňe demonstrasion söwda.':'Sebet boş. Ilki önümleri saýlaň.');
 }
 exit(player,controller,camera={}){
  if(!this.active)return false;this.dialogueSystem?.close();const outside=this.savedExteriorPosition;
  this.active.floorRooms.forEach(room=>{disposeInteriorNPCs(room.npcs);this.loader.dispose(room.root);});this.active.elevator?.dispose();this.active=null;player.position.copy(outside);
  controller.district=this.savedExteriorDistrict;controller.movementBounds=null;controller.floorY=0;
  camera.setYaw?.(this.savedYaw);camera.setPitch?.(.24);this.savedExteriorPosition=null;this.savedExteriorDistrict=null;this.hidePanel();return 'Binadan daşary çykdyňyz.';
 }
 showPanel(title,body){
  this.hidePanel();const panel=document.createElement('div');panel.className='interior-panel';
  const heading=document.createElement('strong');heading.textContent=title;const content=document.createElement('p');content.textContent=body;
  const close=document.createElement('button');close.textContent='ÝAP';close.addEventListener('click',()=>this.hidePanel());
  panel.append(heading,content,close);this.uiRoot.append(panel);this.panel=panel;
 }
 hidePanel(){this.panel?.remove();this.panel=null;}
 update(dt){if(!this.active)return;this.elapsed+=dt;updateInteriorNPCs(this.active.npcs,dt);const arrived=this.active.elevator?.update(dt);if(arrived?.arrivedFloor!==undefined)this.switchFloor(arrived.arrivedFloor,arrived.rider.player,arrived.rider.controller);}
 setDaylight(value){this.daylight=value;if(this.active)this.active.floorRooms.forEach(room=>room.lighting.setDaylight(value));}
 setQuality(level){this.quality=level;this.factory.setQuality(level);if(this.active)this.active.floorRooms.forEach(room=>{room.lighting.setQuality(level);room.assetRoot?.traverse(object=>{const mats=Array.isArray(object.material)?object.material:[object.material];mats.forEach(material=>{if(material&&'roughness' in material)material.roughness=level==='low'?.95:.72;});});});}
 dispose(){this.dialogueSystem?.close();if(this.active){this.active.floorRooms.forEach(room=>{disposeInteriorNPCs(room.npcs);this.loader.dispose(room.root);});this.active.elevator?.dispose();}this.loader.disposeAssets();this.hidePanel();this.factory.dispose();this.portalMaterial.dispose();for(const b of this.buildings){b.marker?.traverse?.(o=>{if(o.geometry)o.geometry.dispose();});b.marker?.removeFromParent?.();}}
}
