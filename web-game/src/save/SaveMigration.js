import {SaveValidator} from './SaveValidator.js';
const clone=value=>value==null?value:JSON.parse(JSON.stringify(value));
export class SaveMigration{
 static migrate(source){
  if(!source||typeof source!=='object'||Array.isArray(source))return null;
  if(source.schemaVersion===3&&SaveValidator.validateSnapshot(source))return clone(source);
  if(![1,2,undefined].includes(source.version))return null;
  const player=source.player??{},position=player.position??{x:player.x??0,y:player.y??0,z:player.z??0},rotation=player.rotation??{x:0,y:player.yaw??0,z:0};
  const economyV2=clone(source.economyV2??source.economy??{balance:250,owned:[]}),inventoryV1=clone(source.inventoryV1??source.inventory??{version:1,items:[],equipped:{}});
  const migrated={schemaVersion:3,player:{position:{x:position.x,y:position.y??0,z:position.z},rotation:{x:rotation.x??0,y:rotation.y??0,z:rotation.z??0},camera:{yaw:player.cameraYaw??player.yaw??0,pitch:player.cameraPitch??0}},
   profile:{level:1,xp:0,achievements:[],completedMissions:source.stage7?.completed??[],ownedVehicles:[],ownedProperties:[],ownedBusinesses:[],activeVehicle:null,...clone(source.profile??{})},
   economy:economyV2,economyV2,inventory:inventoryV1,inventoryV1,
   ownership:clone(source.ownership??{vehicles:source.ownedItems?.includes('bike')?['bike']:[],activeVehicle:null,properties:[],businesses:[]}),
   settings:clone(source.settings??{graphicsQuality:'medium',soundEnabled:true,dayNight:{time:12,speed:.025,paused:false}}),
   missions:{legacy:clone(source.missions??null),stage7:clone(source.stage7??null)},
   world:clone(source.world??{found:source.found??0,collectedMarkers:source.collectedMarkers??[],shop:source.shop??null,survival:source.survival??null,ownedItems:source.ownedItems??[]}),
   savedAt:Number.isFinite(source.savedAt)?source.savedAt:Date.now()};
  return SaveValidator.validateSnapshot(migrated)?migrated:null;
 }
}
