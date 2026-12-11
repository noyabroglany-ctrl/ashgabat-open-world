export class VehicleManager {
  constructor(){this.vehicles=new Set();this.active=null;}
  add(vehicle){this.vehicles.add(vehicle);return vehicle;}
  remove(vehicle){if(this.active===vehicle)this.active=null;this.vehicles.delete(vehicle);}
  enter(vehicle){if(!this.vehicles.has(vehicle)||this.active)return false;this.active=vehicle;vehicle.setPlayerMode(true);return true;}
  exit(){if(!this.active)return null;const v=this.active;v.setPlayerMode(false);this.active=null;return v;}
  nearest(position,maxDistance=5){let result=null,best=maxDistance;for(const v of this.vehicles){if(!v.root.visible)continue;const d=Math.hypot(v.root.position.x-position.x,v.root.position.z-position.z);if(d<best){best=d;result=v;}}return result;}
  dispose(){for(const v of this.vehicles)v.dispose();this.vehicles.clear();this.active=null;}
}
