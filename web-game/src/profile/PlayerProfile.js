export class PlayerProfile{
 constructor(){this.level=1;this.xp=0;this.achievements=new Set();this.completedMissions=new Set();this.ownedVehicles=new Set();this.ownedProperties=new Set();this.ownedBusinesses=new Set();this.activeVehicle=null;}
 addXP(amount){if(!Number.isSafeInteger(amount)||amount<=0)return false;this.xp+=amount;while(this.xp>=this.level*100){this.xp-=this.level*100;this.level++;}return true;}
 unlockAchievement(id){if(typeof id!=='string'||!id.trim())return false;const size=this.achievements.size;this.achievements.add(id);return this.achievements.size!==size;}
 setCompletedMissions(ids){if(!Array.isArray(ids)||ids.some(id=>typeof id!=='string'))return false;this.completedMissions=new Set(ids);return true;}
 ownVehicle(id){if(typeof id!=='string'||!id.trim())return false;this.ownedVehicles.add(id);return true;}
 ownProperty(id){if(typeof id!=='string'||!id.trim())return false;this.ownedProperties.add(id);return true;}
 ownBusiness(id){if(typeof id!=='string'||!id.trim())return false;this.ownedBusinesses.add(id);return true;}
 setActiveVehicle(id){if(id!==null&&!this.ownedVehicles.has(id))return false;this.activeVehicle=id;return true;}
 snapshot(){return{level:this.level,xp:this.xp,achievements:[...this.achievements],completedMissions:[...this.completedMissions],ownedVehicles:[...this.ownedVehicles],ownedProperties:[...this.ownedProperties],ownedBusinesses:[...this.ownedBusinesses],activeVehicle:this.activeVehicle};}
 restore(d){if(!d||!Number.isInteger(d.level)||d.level<1||!Number.isSafeInteger(d.xp)||d.xp<0||!['achievements','completedMissions','ownedVehicles','ownedProperties','ownedBusinesses'].every(k=>Array.isArray(d[k])&&d[k].every(v=>typeof v==='string'))||(d.activeVehicle!==null&&!d.ownedVehicles.includes(d.activeVehicle)))return false;this.level=d.level;this.xp=d.xp;this.achievements=new Set(d.achievements);this.completedMissions=new Set(d.completedMissions);this.ownedVehicles=new Set(d.ownedVehicles);this.ownedProperties=new Set(d.ownedProperties);this.ownedBusinesses=new Set(d.ownedBusinesses);this.activeVehicle=d.activeVehicle;return true;}
}
