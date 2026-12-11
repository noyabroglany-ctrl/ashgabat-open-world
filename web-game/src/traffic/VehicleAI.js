export class VehicleAI {
 constructor(vehicle,route,index,trafficLights,startIndex=0){this.vehicle=vehicle;this.route=route;this.index=(startIndex+1)%route.length;this.trafficLights=trafficLights;this.cruiseSpeed=vehicle.maxSpeed*(.55+(index%4)*.1);}
 update(dt,vehicles){
  let target=this.route[this.index];if(!target){this.vehicle.brake();return;}
  const p=this.vehicle.root.position;let dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz),desired=Math.atan2(dx,dz),targetSpeed=this.cruiseSpeed;
  const signal=this.trafficLights.getSignalAt(target.x,target.z),northSouth=Math.abs(Math.cos(desired))>Math.abs(Math.sin(desired));
  if(signal&&!this.trafficLights.isGreen(northSouth?'northSouth':'eastWest')&&d<13)targetSpeed=0;
  else if(d<3){this.index=(this.index+1)%this.route.length;target=this.route[this.index];dx=target.x-p.x;dz=target.z-p.z;desired=Math.atan2(dx,dz);}
  for(const other of vehicles){if(other===this.vehicle||!other.root.visible)continue;const gap=Math.hypot(other.root.position.x-p.x,other.root.position.z-p.z);if(gap<7)targetSpeed=Math.min(targetSpeed,Math.max(0,(gap-2)*.65));}
  this.vehicle.setSteering(desired);this.vehicle.setTargetSpeed(targetSpeed);
 }
}
