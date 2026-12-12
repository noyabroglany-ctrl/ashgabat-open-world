import * as THREE from 'three';
import { PerformanceMonitor } from './diagnostics/PerformanceMonitor.js';
import { AdaptiveQualityGovernor } from './settings/AdaptiveQualityGovernor.js';
import { UiUpdateScheduler } from './settings/UiUpdateScheduler.js';
import './style.css';
import { DistrictManager, DayNightController } from './world/CityWorld.js';
import { WeatherController } from './world/weather/WeatherController.js';
import { PlayerModel } from './player/PlayerModel.js';
import { PlayerController } from './player/PlayerController.js';
import { applyGraphicsQuality, getSavedGraphicsQuality, GRAPHICS_QUALITY } from './settings/GraphicsQuality.js';
import { NPCManager } from './ai/NPCManager.js';
import { NPCDialogueSystem } from './ai/NPCDialogueSystem.js';
import { TrafficLightSystem } from './traffic/TrafficLightSystem.js';
import { TrafficManager } from './traffic/TrafficManager.js';
import { BusSystem } from './transport/BusSystem.js';
import { InteractionManager } from './interactions/InteractionManager.js';
import { AudioManager } from './audio/AudioManager.js';
import { MiniMap } from './ui/MiniMap.js';
import { VehicleHUD } from './ui/VehicleHUD.js';
import { InteriorManager } from './interiors/InteriorManager.js';
import { MissionEngine } from './progression/MissionEngine.js';
import { MissionController } from './missions/MissionController.js';
import { ShopSystem } from './progression/ShopSystem.js';
import { SurvivalSystem } from './progression/SurvivalSystem.js';
import { SaveManager } from './save/SaveManager.js';
import { LoadManager } from './save/LoadManager.js';
import { SaveValidator } from './save/SaveValidator.js';
import { SaveUI } from './save/SaveUI.js';
import { PlayerProfile } from './profile/PlayerProfile.js';
import { GameSettings } from './settings/GameSettings.js';
import { EconomyManager } from './economy/EconomyManager.js';
import { InventoryRegistry } from './inventory/InventoryRegistry.js';
import { InventoryManager } from './inventory/InventoryManager.js';
import { InventoryUI } from './inventory/InventoryUI.js';
import { NavigationSystem } from './progression/NavigationSystem.js';
const root=document.querySelector('#game-root'),loading=document.querySelector('#loading'),countLabel=document.querySelector('#collect-count'),message=document.querySelector('#message'),complete=document.querySelector('#complete');
const weatherButton=document.querySelector('#weather-button');
const timeLabel=document.querySelector('#time-label'),timeButton=document.querySelector('#time-button'),speedButton=document.querySelector('#speed-button'),graphicsButton=document.querySelector('#graphics-button');
const locationLabel=document.querySelector('#location-label'),stateLabel=document.querySelector('#player-state'),fpsLabel=document.querySelector('#fps-label');
const performanceMonitor=new PerformanceMonitor(),qualityGovernor=new AdaptiveQualityGovernor(),uiScheduler=new UiUpdateScheduler(.1),diagnosticsPanel=document.querySelector('#diagnostics-panel'),diagnosticsOutput=document.querySelector('#diagnostics-output');
function refreshDiagnostics(){if(diagnosticsOutput)diagnosticsOutput.textContent=JSON.stringify(performanceMonitor.snapshot(),null,2);}
document.querySelector('#diagnostics-button')?.addEventListener('click',()=>{diagnosticsPanel.hidden=!diagnosticsPanel.hidden;if(!diagnosticsPanel.hidden)refreshDiagnostics();});
document.querySelector('#diagnostics-close')?.addEventListener('click',()=>{diagnosticsPanel.hidden=true;});
document.querySelector('#diagnostics-copy')?.addEventListener('click',async()=>{const report=JSON.stringify(performanceMonitor.snapshot(),null,2);try{await navigator.clipboard.writeText(report);message.textContent='Diagnostika hasabaty göçürildi.';}catch{diagnosticsOutput.textContent=report+'\n\nGöçürmek üçin teksti basyp saklaň.';}});
let diagnosticsLastRefresh=0;
root.addEventListener('pointerdown',e=>performanceMonitor.markTouchStart(e.pointerId,performance.now(),e.timeStamp),true);
root.addEventListener('pointerup',e=>performanceMonitor.markTouchEnd(e.pointerId,performance.now(),e.timeStamp),true);
root.addEventListener('pointercancel',e=>performanceMonitor.markTouchEnd(e.pointerId),true);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9fc5df);scene.fog=new THREE.Fog(0x9fc5df,95,360);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,650),renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=false;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;root.prepend(renderer.domElement);
const hemi=new THREE.HemisphereLight(0xe8f4ff,0x766b5c,1.6);scene.add(hemi);const sun=new THREE.DirectionalLight(0xffe4b7,2.1);sun.position.set(-70,120,55);scene.add(sun);
const district=new DistrictManager(scene),weather=new WeatherController(scene,district.materials.asphalt),trafficLights=new TrafficLightSystem(scene),traffic=new TrafficManager(scene,trafficLights,district),buses=new BusSystem(scene,traffic),npcs=new NPCManager(scene,district,trafficLights,{quality:'medium',uiRoot:root});
const npcDialogue=new NPCDialogueSystem(root);npcs.setDialogueSystem(npcDialogue);npcs.setTrafficManager(traffic);
const interactions=new InteractionManager(),audio=new AudioManager(),miniMap=new MiniMap(document.querySelector('#mini-map')),vehicleHUD=new VehicleHUD(root);
let interiorManager=null;
const dayNight=new DayNightController(scene,sun,hemi,district.environment,(time,daylight)=>{const h=Math.floor(time),m=Math.floor((time-h)*60);timeLabel.textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');traffic.setNight(daylight<.25);interiorManager?.setDaylight(daylight);});
let graphicsQuality=getSavedGraphicsQuality();
function setGraphicsQuality(value){graphicsQuality=applyGraphicsQuality(renderer,district,sun,value);try{globalThis.localStorage?.setItem('ashgabat.graphicsQuality',graphicsQuality);}catch{}district.setQuality(graphicsQuality,GRAPHICS_QUALITY[graphicsQuality]);interiorManager?.setQuality(graphicsQuality);npcs.setQuality(graphicsQuality);traffic.setQuality(graphicsQuality);graphicsButton.textContent='GRAFIKA: '+GRAPHICS_QUALITY[graphicsQuality].label;}
setGraphicsQuality(graphicsQuality);
interiorManager=new InteriorManager(scene,root,{quality:graphicsQuality});
interiorManager.setDialogueSystem(npcDialogue);
npcs.setInteriorManager(interiorManager);
interiorManager.registerBuildings(district.buildings.buildingRecords);
weatherButton?.addEventListener('click',()=>{weather.cycle();weatherButton.textContent='HOWA: '+({clear:'AÇYK',cloudy:'BULUTLY',rain:'ÝAGYŞ'}[weather.current]);});
graphicsButton.addEventListener('click',()=>{const levels=['low','medium','high'];const next=levels[(levels.indexOf(graphicsQuality)+1)%levels.length];setGraphicsQuality(next);gameSettings.update({graphicsQuality:next});});
const player=new THREE.Group();scene.add(player);player.position.set(0,0,0);const playerModel=new PlayerModel(player),playerController=new PlayerController(player,district,playerModel);
const markers=[],markerMaterial=new THREE.MeshStandardMaterial({color:0xffd980,metalness:.25,roughness:.3});
for(const [x,z] of [[-145,-145],[145,-145],[-145,145],[145,145],[50,50]]){const g=new THREE.Group(),ring=new THREE.Mesh(new THREE.TorusGeometry(.8,.12,6,18),markerMaterial);ring.rotation.x=Math.PI/2;g.add(ring);const orb=new THREE.Mesh(new THREE.OctahedronGeometry(.42),markerMaterial);orb.position.y=.45;g.add(orb);g.position.set(x,1.4,z);scene.add(g);markers.push(g);}
const benches=[];for(const [x,z] of [[39,39],[61,39],[39,61],[61,61]]){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const mat=new THREE.MeshStandardMaterial({color:0x8b7658,roughness:.8}),seat=new THREE.Mesh(new THREE.BoxGeometry(2,.18,.62),mat),back=new THREE.Mesh(new THREE.BoxGeometry(2,.65,.15),mat);seat.position.y=.65;g.add(seat);back.position.set(0,1,-.22);g.add(back);benches.push({position:{x,z},group:g,label:'OTURGYÇDA OTUR'});}
const doorPivot=new THREE.Group();doorPivot.position.set(-32.5,0,33.5);scene.add(doorPivot);const doorFrame=new THREE.Mesh(new THREE.BoxGeometry(1.5,2.6,.18),new THREE.MeshStandardMaterial({color:0xd5c2a0,roughness:.7}));doorFrame.position.set(-33.1,1.3,33.5);scene.add(doorFrame);const door=new THREE.Mesh(new THREE.BoxGeometry(1.25,2.35,.12),new THREE.MeshStandardMaterial({color:0x76583e,roughness:.7}));door.position.set(.62,1.2,0);doorPivot.add(door);
let doorOpen=false,isSitting=false,activeVehicle=null,busPassenger=null,found=0,collectedMarkers=[],yaw=0,pitch=.24,running=false;
const input={x:0,y:0},clock=new THREE.Clock(),target=new THREE.Vector3(),desiredCamera=new THREE.Vector3(),raycaster=new THREE.Raycaster(),collidableMeshes=[];
const economy=new EconomyManager({initialBalance:250}),shop=new ShopSystem(),survival=new SurvivalSystem();
const saveManager=new SaveManager(),loadManager=new LoadManager(saveManager),playerProfile=new PlayerProfile(),gameSettings=new GameSettings();
gameSettings.update({graphicsQuality,soundEnabled:audio.enabled,dayNight:{time:dayNight.time,speed:dayNight.speed,paused:dayNight.paused}});
const inventoryRegistry=new InventoryRegistry(),inventory=new InventoryManager(inventoryRegistry),inventoryUI=new InventoryUI(root,inventory,economy);
const shopPanel=document.querySelector('#shop-panel');
function updateSurvivalHUD(){
 const state=survival.snapshot();
 const hunger=document.querySelector('#hunger-status'),thirst=document.querySelector('#thirst-status'),energy=document.querySelector('#energy-status');
 hunger.textContent='AÇLYK: '+Math.round(state.hunger)+'%';
 thirst.textContent='SUW: '+Math.round(state.thirst)+'%';if(energy)energy.textContent='GÜÝÇ: '+Math.round(state.energy)+'%';
 hunger.dataset.level=state.hungerLevel;thirst.dataset.level=state.thirstLevel;if(energy)energy.dataset.level=state.energyLevel;
}
function updateShopPanel(){
 document.querySelector('#shop-balance').textContent='BALANS: '+economy.balance+' TMT';
 updateSurvivalHUD();
 for(const item of ['bike','cityMap','water','meal']){
  const count=shop.inventory[item]??0,button=document.querySelector('[data-shop-item="'+item+'"]'),label=document.querySelector('[data-shop-count="'+item+'"]');
  if(label)label.textContent='Sany: '+count;
  if(button){const product=shop.getItem(item);button.disabled=!shop.canPurchase(item,economy.balance);button.textContent=product.name+' · '+product.price+' TMT';}
 }
}
const missions=new MissionEngine([
 {id:'collect-markers',title:'5 sany nyşany ýygna',reward:250,objectives:[{id:'markers',type:'collect',target:5}]},
 {id:'meet-resident',title:'Bir ýaşaýjy bilen gepleş',reward:150,objectives:[{id:'conversation',type:'talk',target:1}]},
 {id:'first-purchase',title:'Welosiped satyn al',reward:200,objectives:[{id:'purchase',type:'purchase',target:1}]},
 {id:'visit-building',title:'Bir binanyň içine gir',reward:120,objectives:[{id:'visit',type:'visit',target:1}]},
 {id:'ride-bus',title:'Awtobusda ýolagçy bol',reward:100,objectives:[{id:'bus',type:'bus',target:1}]}
]);
const missionController=new MissionController({root,scene,economy,onChange:({mission,reward})=>{if(reward.xp)playerProfile.addXP(reward.xp);playerProfile.setCompletedMissions(missionController.manager.completed);message.textContent='Täze hekaýa: '+mission.title+' · +'+reward.money+' TMT, +'+reward.xp+' XP';updateProgressHUD?.();}});
const navigation=new NavigationSystem(markers.map((marker,index)=>({id:'marker-'+index,name:'Nyşan '+(index+1),x:marker.position.x,z:marker.position.z})));
let ownedItems=[];
function updateProgressHUD(){
 const active=missions.status();
 document.querySelector('#money-label').textContent='MANAT: '+economy.balance+' TMT';
 document.querySelector('#mission-label').textContent=active?'WEZIPE: '+active.title:'WEZIPE: Hemmesi tamamlandy';
 const objectiveText=document.querySelector('#objective-text');
 if(objectiveText){
  const labels={collect:'NYŞANLAR',talk:'GEPLENIŞ',purchase:'SATYN ALMA',visit:'BINA',bus:'AWTOBUS'};
  objectiveText.textContent=active?active.objectives.map(item=>(labels[item.type]??item.id.toUpperCase())+': '+item.current+'/'+item.target).join(' · '):'ÄHLI WEZIPELER TAMAMLANDY';
 }
 const nav=navigation.read(player.position);
 document.querySelector('#nav-label').textContent=nav?'UGUR: '+nav.waypoint.name+' · '+Math.round(nav.distance)+' m · '+Math.round((nav.heading*180/Math.PI+360)%360)+'°':'UGUR: —';
 document.querySelector('#buy-bike-button').disabled=false;
 document.querySelector('#buy-bike-button').textContent='DÜKAN';
 updateShopPanel();
}
function applyMissionProgress(type,amount=1){
 const before=missions.claimedRewards();
 missions.record(type,amount);
 const stage7Types={collect:['CollectObject',{}],talk:['TalkToNPC',{}],purchase:['CompleteInteraction',{interaction:'purchase'}],visit:['EnterBuilding',{}],exitBuilding:['ExitBuilding',{}],bus:['BoardVehicle',{vehicle:'bus'}],exitVehicle:['ExitVehicle',{}]};
 const stage7=stage7Types[type];if(stage7)missionController.record(stage7[0],stage7[1],amount);
 const reward=missions.claimedRewards()-before;
 if(reward>0){economy.add(reward);message.textContent='Wezipe sylagy: +'+reward+' TMT';}
 updateProgressHUD();
}
function captureSave(){
 playerProfile.setCompletedMissions(missionController.manager.completed);
 const profile=playerProfile.snapshot();
 return {schemaVersion:3,
  player:{position:{x:player.position.x,y:player.position.y,z:player.position.z},rotation:{x:player.rotation.x,y:player.rotation.y,z:player.rotation.z},camera:{yaw,pitch}},
  profile,
  ownership:{vehicles:[...profile.ownedVehicles],activeVehicle:profile.activeVehicle,properties:[...profile.ownedProperties],businesses:[...profile.ownedBusinesses]},
  settings:gameSettings.snapshot(),economy:economy.snapshot(),economyV2:economy.snapshot(),
  inventory:inventory.snapshot(),inventoryV1:inventory.snapshot(),
  missions:{legacy:missions.serialize(),stage7:missionController.snapshot()},
  world:{found,collectedMarkers:[...collectedMarkers],shop:shop.serialize(),survival:survival.serialize(),ownedItems:[...ownedItems]},savedAt:Date.now()};
}
async function restoreSave(slotId=null){
 const loaded=await loadManager.load(slotId);if(!loaded.ok)return false;
 const data=loaded.snapshot,world=data.world??data,playerData=data.player;
 if(!SaveValidator.validateSnapshot(data)||!playerData||!Number.isFinite(playerData.position.x)||!Number.isFinite(playerData.position.z))return false;
 const economyData=data.economyV2??data.economy,inventoryData=data.inventoryV1??data.inventory;
 const legacyMissions=data.missions?.legacy??data.missions,stage7=data.missions?.stage7??data.stage7;
 if(!economy.restore(economyData)||(legacyMissions&&!missions.restore(legacyMissions))||!shop.restore(world.shop??{bike:Array.isArray(world.ownedItems)&&world.ownedItems.includes('bike')?1:0}))return false;
 if(stage7&&!missionController.restore(stage7))return false;
 if(!inventory.restore(inventoryData))return false;
 if(world.survival&&!survival.restore(world.survival))return false;
 const position=playerData.position,rotation=playerData.rotation??{x:0,y:0,z:0};
 player.position.set(THREE.MathUtils.clamp(position.x,-244,244),THREE.MathUtils.clamp(position.y??0,-10,80),THREE.MathUtils.clamp(position.z,-244,244));
 player.rotation.set(rotation.x??0,rotation.y??0,rotation.z??0);
 yaw=Number.isFinite(playerData.camera?.yaw)?playerData.camera.yaw:rotation.y??0;
 pitch=Number.isFinite(playerData.camera?.pitch)?THREE.MathUtils.clamp(playerData.camera.pitch,-.05,.75):.24;
 const markersSaved=world.collectedMarkers;
 collectedMarkers=Array.isArray(markersSaved)?[...new Set(markersSaved.filter(index=>Number.isInteger(index)&&index>=0&&index<markers.length))]:Array.from({length:Number.isInteger(world.found)?Math.max(0,Math.min(5,world.found)):0},(_,index)=>index);
 found=collectedMarkers.length;ownedItems=Array.isArray(world.ownedItems)?world.ownedItems.filter(x=>typeof x==='string'):[];
 if(shop.inventory.bike>0&&!ownedItems.includes('bike'))ownedItems.push('bike');
 markers.forEach((marker,index)=>marker.visible=!collectedMarkers.includes(index));countLabel.textContent=found+' / 5';
 const p=data.profile??{};
 if(!playerProfile.restore({level:p.level??1,xp:p.xp??0,achievements:p.achievements??[],completedMissions:p.completedMissions??[],ownedVehicles:data.ownership.vehicles,ownedProperties:data.ownership.properties,ownedBusinesses:data.ownership.businesses,activeVehicle:data.ownership.activeVehicle??null}))return false;
 if(!gameSettings.restore(data.settings))return false;applyGameSettings();updateProgressHUD();return true;
}
function applyGameSettings(){
 const s=gameSettings.snapshot();setGraphicsQuality(s.graphicsQuality);if(audio.enabled!==s.soundEnabled)audio.setEnabled(s.soundEnabled);
 dayNight.setTime(s.dayNight.time);dayNight.setSpeed(s.dayNight.speed);dayNight.paused=s.dayNight.paused;
}
navigation.setWaypoint('marker-0');
let saveLayerReady=false;
async function initializeSaveLayer(){
 try{
  await saveManager.initialize();await saveManager.importLegacy();await restoreSave();
  const firstUncollected=markers.findIndex(marker=>marker.visible);if(firstUncollected>=0)navigation.setWaypoint('marker-'+firstUncollected);else navigation.clear();
  const saveUI=new SaveUI(root,saveManager,{
   onSave:async(id)=>{const result=await saveManager.save(id,captureSave(),{overwrite:true});message.textContent=result.ok?'Oýun ýatda saklandy.':'Ýatda saklamak başartmady.';if(result.ok)saveUI.close();},
   onLoad:async(id)=>{const ok=await restoreSave(id);message.textContent=ok?'Ýatda saklanan oýun ýüklendi.':'Saklanan oýun tapylmady ýa-da nädogry.';if(ok)saveUI.close();},
   onNewGame:async()=>{await saveManager.clearAll();location.reload();},
   onSettings:(patch)=>{if(patch==='read')return gameSettings.snapshot();const ok=gameSettings.update(patch);if(ok)applyGameSettings();return ok;},
   onProfile:()=>playerProfile.snapshot()
  });
  document.querySelector('#save-button').addEventListener('click',()=>saveUI.open('save'));
  document.querySelector('#load-button').addEventListener('click',()=>saveUI.open('load'));
 }catch(error){console.warn('[SaveManager] Initialization failed:',error);message.textContent='Ýatda saklama ulgamy wagtlaýyn elýeterli däl.';}
 finally{saveLayerReady=true;loading.remove();}
}
void initializeSaveLayer().then(() => {
  if (new URLSearchParams(globalThis.location?.search ?? '').get('ga') !== '1') return;
  return import('./qa/GameAnythingBridge.js').then(({ installGameAnythingBridge }) => {
    installGameAnythingBridge({ player, missionController, economy, playerProfile, interactions });
  });
}).catch((error) => console.warn('[Game-Anything] Bridge initialization failed:', error));
document.querySelector('#buy-bike-button').addEventListener('click',()=>{shopPanel.hidden=false;updateShopPanel();});
document.querySelector('#shop-close').addEventListener('click',()=>{shopPanel.hidden=true;});
shopPanel.addEventListener('click',(event)=>{
 const useButton=event.target.closest('[data-use-item]');
 if(useButton){
  const itemId=useButton.dataset.useItem;
  if(!inventory.get(itemId)||!shop.use(itemId,survival)||!inventory.remove(itemId,1)){message.textContent='Bu önümi ulanyp bolmaýar: ätiýaç ýok ýa-da görkeziji doly.';updateShopPanel();return;}
  message.textContent=(itemId==='water'?'Suw içdiňiz. Suw derejesi dikeldildi.':'Naharlanyp, açlyk derejesini dikeldiňiz.');
  updateProgressHUD();updateShopPanel();saveManager.save('autosave',captureSave(),{overwrite:true});return;
 }
 const button=event.target.closest('[data-shop-item]');
 if(!button)return;
 const receipt=shop.purchase(button.dataset.shopItem,economy);
 if(!receipt){message.textContent='Bu harydy satyn almak üçin pul ýeterlik däl ýa-da ol eýýäm bar.';updateShopPanel();return;}
 if(!inventory.add(receipt.id,1)){shop.inventory[receipt.id]-=1;economy.add(receipt.price,'Satyn alyş yzyna gaýtaryldy');message.textContent='Torbada ýer ýok ýa-da haryt goşulmady.';updateShopPanel();return;}
 if(receipt.id==='bike'&&!ownedItems.includes('bike'))ownedItems.push('bike');
 applyMissionProgress('purchase');
 message.textContent=receipt.name+' satyn alyndy. Balans: '+receipt.balance+' TMT.';
 updateProgressHUD();
});

scene.traverse(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry')collidableMeshes.push(o);});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function focusPosition(){return activeVehicle?.root.position??busPassenger?.root.position??player.position;}
function safeVehicleExit(vehicle,side=1){const yaw=vehicle.root.rotation.y,forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));const candidates=[vehicle.root.position.clone().addScaledVector(forward,-3).addScaledVector(right,side*1.8),vehicle.root.position.clone().addScaledVector(right,side*3),vehicle.root.position.clone().addScaledVector(forward,-4)];for(const p of candidates){p.y=0;if(Math.abs(p.x)<241&&Math.abs(p.z)<241&&!district.collides(p,.65))return p;}return candidates[2].set(vehicle.root.position.x,0,vehicle.root.position.z-4);}
function locationName(p){if(p.x>15&&p.x<85&&p.z>15&&p.z<85)return 'Merkezi seýilgäh';const east=p.x>50?'Gündogar':p.x< -50?'Günbatar':'Merkezi',north=p.z< -50?'Demirgazyk':p.z>50?'Günorta':'merkez';return east+' '+north+' etraby';}
function updateCamera(dt){const followed=activeVehicle?.root??busPassenger?.root??player,height=activeVehicle||busPassenger?2.25:1.45,distance=activeVehicle||busPassenger?10:7.2;target.set(followed.position.x,followed.position.y+height,followed.position.z);const horizontal=Math.cos(pitch)*distance;desiredCamera.set(target.x+Math.sin(yaw)*horizontal,target.y+Math.sin(pitch)*distance+1.1,target.z+Math.cos(yaw)*horizontal);const direction=desiredCamera.clone().sub(target);raycaster.set(target,direction.clone().normalize());raycaster.far=direction.length();const hits=interiorManager?.active?raycaster.intersectObject(interiorManager.active.root,true):raycaster.intersectObjects(collidableMeshes,false);if(hits.length)desiredCamera.copy(target).addScaledVector(direction.normalize(),Math.max(1.25,hits[0].distance-.35));camera.position.lerp(desiredCamera,1-Math.pow(.001,dt));camera.lookAt(target);}
function updatePlayer(dt){if(!activeVehicle&&!busPassenger&&!isSitting&&!interiorManager?.isRidingElevator)playerController.update(dt,{yaw,input,running,...survival.getMovementEffects()});if(isSitting&&(Math.abs(input.x)+Math.abs(input.y)>.2)){isSitting=false;player.position.y=playerController.floorY??0;}for(let i=0;i<markers.length;i++){const marker=markers[i];if(!marker.visible)continue;marker.rotation.y+=dt*1.1;marker.position.y=1.4+Math.sin(clock.elapsedTime*2+i)*.18;if(marker.position.distanceTo(player.position)<2.6&&!activeVehicle&&!busPassenger&&!interiorManager?.active){marker.visible=false;collectedMarkers.push(i);found=collectedMarkers.length;countLabel.textContent=found+' / 5';applyMissionProgress('collect');const nextMarker=markers.findIndex(m=>m.visible);if(nextMarker>=0)navigation.setWaypoint('marker-'+nextMarker);else navigation.clear();message.textContent='Nyşan tapyldy! '+found+'/5';if(found===5)complete.hidden=false;}}}
function addInteraction(position,label,range,activate){interactions.register({position,label,range,activate});}
function updateInteractions(){interactions.clear();if(interiorManager?.active){const item=interiorManager.getInteriorInteraction(player.position);if(item)addInteraction(item.position,item.label,item.range,()=>{const result=interiorManager.activate(item,player,playerController,{exteriorDistrict:district,setYaw:v=>yaw=v,setPitch:v=>pitch=v,economy,survival,onPurchase:receipt=>{applyMissionProgress('purchase');updateProgressHUD();saveManager.save('autosave',captureSave(),{overwrite:true});}});if(item.action==='sit')isSitting=true;if(item.action==='exit'){isSitting=false;applyMissionProgress('exitBuilding');}return result;});}else if(!activeVehicle&&!busPassenger){const buildingAction=interiorManager?.getExteriorInteraction(player.position);if(buildingAction)addInteraction(buildingAction.position,buildingAction.label,buildingAction.range,()=>{isSitting=false;const result=buildingAction.activate(player,playerController,{yaw:()=>yaw,setYaw:v=>yaw=v,setPitch:v=>pitch=v});if(result)applyMissionProgress('visit');return result;});const vehicle=traffic.nearest(player.position,5.8);if(vehicle)addInteraction(vehicle.root.position,vehicle.type==='bus'?'AWTOBUSA MÜN':'ULAGA MÜN',5.8,()=>{if(vehicle.type==='bus'){busPassenger=vehicle;player.visible=false;vehicleHUD.setPassenger(true);applyMissionProgress('bus');message.textContent='Awtobusda ýolagçy hökmünde şäheri synlaň.';return 'Awtobusa mündüňiz.';}activeVehicle=traffic.enter(vehicle);player.visible=false;vehicleHUD.setDriving(true,vehicle.type==='taxi'?'TAKSI':'ULAG');message.textContent='Ulag dolandyryşy işjeň.';return 'Ulagyň içine mündüňiz.';});
 const npc=npcs.getNearest(player.position,3.4);if(npc)addInteraction(npc.root.position,'GEPLENIŞ',3.4,()=>{const result=npcs.openDialogue(npc,'general');applyMissionProgress('talk');return result;});
 const bench=benches.find(b=>Math.hypot(b.position.x-player.position.x,b.position.z-player.position.z)<2.8);if(bench)addInteraction(bench.position,bench.label,2.8,()=>{isSitting=!isSitting;player.position.set(bench.position.x+1.8,0,bench.position.z);player.rotation.y=Math.PI/2;message.textContent=isSitting?'Oturgyçda dynç alýarsyňyz.':'Hereket edip bilersiňiz.';return isSitting?'Oturgyçda oturdyňyz.':'Ýerinden turduňyz.';});
 if(Math.hypot(-32.5-player.position.x,33.5-player.position.z)<3.2)addInteraction({x:-32.5,z:33.5},'DÜKANA GIR',3.2,()=>{doorOpen=!doorOpen;doorPivot.rotation.y=doorOpen?-.95:0;if(doorOpen){shopPanel.hidden=false;updateShopPanel();return 'Dükana girdiňiz. Haryt saýlaň.';}shopPanel.hidden=true;return 'Dükanyň gapysy ýapyldy.';});}
 const current=interactions.update(player.position);vehicleHUD.setInteraction(current?.label??'HEREKET',Boolean(current)&&!activeVehicle&&!busPassenger);}
function updateHUD(){updateSurvivalHUD();const position=focusPosition(),inside=interiorManager?.active;locationLabel.textContent=inside?inside.name+' · '+(inside.floorIndex+1)+'-nji gat':locationName(position);document.querySelector('#mini-map').style.display='';stateLabel.textContent=activeVehicle?'Ulag sürýär':busPassenger?'Awtobusda ýolagçy':isSitting?'Dynç alýar':inside?'Binanyň içinde':'Pyýada';vehicleHUD.updateSpeed(activeVehicle?.speed??busPassenger?.speed??0);miniMap.setMissionMarkers(missionController.getMarkerPoints());if(inside)miniMap.updateInterior(position,inside,inside.floorIndex);else miniMap.update(position,traffic.vehicles.map(e=>e.vehicle),buses.stops);updateProgressHUD();}
let fpsFrames=0,fpsTime=0,saveElapsed=0;
function animate(){requestAnimationFrame(animate);const now=performance.now();performanceMonitor.recordFrame(now);const dt=Math.min(clock.getDelta(),.04),focus=focusPosition();survival.update(dt,{running:running&&!isSitting&&!activeVehicle&&!busPassenger,resting:isSitting});if(saveLayerReady){saveElapsed+=dt;if(saveElapsed>=8){saveElapsed=0;void saveManager.save('autosave',captureSave(),{overwrite:true});}}dayNight.update(dt);weather.update(dt,focus);trafficLights.update(dt);traffic.update(dt,focus);buses.update(dt);npcs.update(dt,focus,dayNight.time,buses);interiorManager?.update(dt);updatePlayer(dt);
// Stage 7: synchronize story objectives with the active world position each frame.
missionController.update({x:focusPosition().x,z:focusPosition().z,inVehicle:Boolean(activeVehicle)},dayNight.time);if(uiScheduler.update(dt)){updateInteractions();updateHUD();}updateCamera(dt);audio.updateVehicle(activeVehicle?.speed??0);fpsFrames++;fpsTime+=dt;if(fpsTime>=1){const fps=Math.round(fpsFrames/fpsTime);fpsLabel.textContent=fps+' FPS';const nextQuality=qualityGovernor.update(fps,graphicsQuality);if(nextQuality){setGraphicsQuality(nextQuality);gameSettings.update({graphicsQuality:nextQuality});message.textContent='FPS peseldi: grafika awtomatiki '+GRAPHICS_QUALITY[nextQuality].label+' derejesine geçirildi.';}fpsFrames=0;fpsTime=0;}if(!diagnosticsPanel.hidden&&now-diagnosticsLastRefresh>1000){refreshDiagnostics();diagnosticsLastRefresh=now;}district.update(camera);renderer.render(scene,camera);}
animate();
const times=[7.5,12,17.5,21.5,2.5];let timeIndex=1,speedIndex=0;timeButton.addEventListener('click',()=>{timeIndex=(timeIndex+1)%times.length;dayNight.setTime(times[timeIndex]);gameSettings.update({dayNight:{time:dayNight.time}});});const speeds=[.025,.07,.16];speedButton.addEventListener('click',()=>{speedIndex=(speedIndex+1)%speeds.length;dayNight.setSpeed(speeds[speedIndex]);gameSettings.update({dayNight:{speed:dayNight.speed}});speedButton.textContent=['1×','3×','6×'][speedIndex];});
const zone=document.querySelector('#joystick-zone'),base=document.querySelector('#joystick-base'),stick=document.querySelector('#joystick-stick');let joyPointer=null,lookPointer=null,lastX=0,lastY=0;
function setJoy(e){const r=base.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,limit=36,len=Math.hypot(dx,dy),scale=len>limit?limit/len:1,sx=dx*scale,sy=dy*scale;stick.style.transform='translate('+sx+'px,'+sy+'px)';input.x=sx/limit;input.y=sy/limit;}
zone.addEventListener('pointerdown',e=>{if(activeVehicle||busPassenger)return;joyPointer=e.pointerId;zone.setPointerCapture(e.pointerId);setJoy(e);});zone.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)setJoy(e);});
function clearJoy(e){if(e.pointerId!==joyPointer)return;joyPointer=null;input.x=0;input.y=0;stick.style.transform='translate(0,0)';}zone.addEventListener('pointerup',clearJoy);zone.addEventListener('pointercancel',clearJoy);
root.addEventListener('pointerdown',()=>audio.start(),{once:true});renderer.domElement.addEventListener('pointerdown',e=>{audio.start();if(e.clientX>innerWidth*.43){lookPointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);}});renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerId!==lookPointer)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;if(activeVehicle){vehicleCamera.yawOffset-=dx*.006;vehicleCamera.pitch=clamp(vehicleCamera.pitch+dy*.003,-.1,.65);}else{yaw-=dx*.006;pitch=clamp(pitch+dy*.003,-.05,.75);}});function endLook(e){if(e.pointerId===lookPointer)lookPointer=null;}renderer.domElement.addEventListener('pointerup',endLook);renderer.domElement.addEventListener('pointercancel',endLook);
document.querySelector('#jump-button').addEventListener('pointerdown',e=>{e.preventDefault();if(!isSitting&&!activeVehicle&&!busPassenger)playerController.jump();});const runButton=document.querySelector('#run-button');runButton.addEventListener('pointerdown',e=>{e.preventDefault();if(!activeVehicle&&!busPassenger)running=true;});['pointerup','pointercancel','pointerleave'].forEach(t=>runButton.addEventListener(t,()=>running=false));
document.querySelector('#interaction-button').addEventListener('click',()=>interactions.activate());document.querySelector('#continue-button').addEventListener('click',()=>{complete.hidden=true;message.textContent='Şäheri öwrenmegi dowam etdirip bilersiňiz.';});
function bindHold(id,key,value){const el=document.querySelector(id);if(!el)return;const down=e=>{e.preventDefault();audio.start();activeVehicle?.setPlayerInput(key,value);},up=()=>activeVehicle?.setPlayerInput(key,0);el.addEventListener('pointerdown',down);['pointerup','pointercancel','pointerleave'].forEach(t=>el.addEventListener(t,up));}
bindHold('#vehicle-accelerate','throttle',1);bindHold('#vehicle-reverse','throttle',-.35);bindHold('#vehicle-left','steer',-1);bindHold('#vehicle-right','steer',1);bindHold('#vehicle-brake','brake',1);
document.querySelector('#exit-vehicle').addEventListener('click',()=>{if(activeVehicle){const v=traffic.exit();player.position.copy(safeVehicleExit(v,1));player.visible=true;activeVehicle=null;vehicleHUD.setDriving(false);missionController.record('ExitVehicle',{vehicle:v?.type??'car'});message.textContent='Ulagdan düşdüňiz.';}else if(busPassenger){const v=busPassenger;player.position.copy(safeVehicleExit(v,1));player.visible=true;busPassenger=null;vehicleHUD.setPassenger(false);missionController.record('ExitVehicle',{vehicle:'bus'});message.textContent='Awtobusdan düşdüňiz.';}});
document.querySelector('#audio-button').addEventListener('click',e=>{audio.setEnabled(!audio.enabled);gameSettings.update({soundEnabled:audio.enabled});e.currentTarget.textContent=audio.enabled?'SES: AÇYK':'SES: ÖÇÜK';});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);applyGraphicsQuality(renderer,district,sun,graphicsQuality);});
