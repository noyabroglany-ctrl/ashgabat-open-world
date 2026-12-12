const finiteTree=(value,seen=new Set())=>{if(typeof value==='number')return Number.isFinite(value);if(value===null||['string','boolean'].includes(typeof value))return true;if(typeof value!=='object'||seen.has(value))return false;seen.add(value);const valid=(Array.isArray(value)?value:Object.values(value)).every(item=>finiteTree(item,seen));seen.delete(value);return valid;};
const vector=v=>v&&['x','y','z'].every(key=>Number.isFinite(v[key]));
export class SaveValidator{
 static validateSnapshot(data){
  if(!data||typeof data!=='object'||Array.isArray(data)||!finiteTree(data))return false;
  if(!data.player||!vector(data.player.position)||!vector(data.player.rotation))return false;
  const p=data.profile;if(!p||!Number.isInteger(p.level)||p.level<1||!Number.isFinite(p.xp)||p.xp<0||!Array.isArray(p.achievements)||!Array.isArray(p.completedMissions))return false;
  const balance=data.economy?.wallet?.balance??data.economyV2?.wallet?.balance??data.economy?.balance;
  if(!Number.isSafeInteger(balance)||balance<0)return false;
  const inventory=data.inventory??data.inventoryV1;if(!inventory||inventory.version!==1||!Array.isArray(inventory.items)||!inventory.equipped||typeof inventory.equipped!=='object')return false;
  if(!data.ownership||!['vehicles','properties','businesses'].every(key=>Array.isArray(data.ownership[key])))return false;
  const s=data.settings;if(!s||!['low','medium','high'].includes(s.graphicsQuality)||typeof s.soundEnabled!=='boolean'||!s.dayNight||!Number.isFinite(s.dayNight.time)||s.dayNight.time<0||s.dayNight.time>=24||!Number.isFinite(s.dayNight.speed)||typeof s.dayNight.paused!=='boolean')return false;
  return true;
 }
 static validateRecord(record){return Boolean(record&&record.schemaVersion===3&&record.snapshot&&this.validateSnapshot(record.snapshot)&&record.metadata&&Number.isFinite(record.metadata.updatedAt));}
}
