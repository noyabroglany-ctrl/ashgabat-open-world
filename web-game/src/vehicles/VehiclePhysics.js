import { getVehicleConfig } from './VehicleConfig.js';
import { VehicleCollision } from './VehicleCollision.js';
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export class VehiclePhysics {
  constructor(vehicle, options = {}) {
    this.vehicle=vehicle; this.config=getVehicleConfig(vehicle.type);
    this.fixedStep=1/60; this.accumulator=0; this.maxSubSteps=4;
    this.collision=options.collision??new VehicleCollision({district:vehicle.district});
    this.longitudinalVelocity=0; this.steeringAngle=0; this.suspensionPhase=0;
  }
  step(dt) {
    const v=this.vehicle,c=this.config,controls=v.controls,previous=v.root.position.clone();
    const throttle=clamp(controls.throttle,-1,1),brake=clamp(controls.brake,0,1);
    if(brake>0){const reduction=c.braking*brake*dt;this.longitudinalVelocity=Math.sign(this.longitudinalVelocity)*Math.max(0,Math.abs(this.longitudinalVelocity)-reduction);}
    else if(Math.abs(throttle)>0.001){
      const desired=throttle>0?throttle*c.maxSpeed:-Math.abs(throttle)*c.reverseSpeed;
      const rate=Math.abs(desired)>Math.abs(this.longitudinalVelocity)?c.acceleration:c.braking*.72;
      this.longitudinalVelocity+=clamp(desired-this.longitudinalVelocity,-rate*dt,rate*dt);
    } else {
      const drag=(1.15+Math.abs(this.longitudinalVelocity)*.075)*dt;
      this.longitudinalVelocity=Math.sign(this.longitudinalVelocity)*Math.max(0,Math.abs(this.longitudinalVelocity)-drag);
    }
    if(!v.playerMode){
      const desired=clamp(v.targetSpeed,-c.reverseSpeed,c.maxSpeed);
      const rate=Math.abs(desired)>Math.abs(this.longitudinalVelocity)?c.acceleration:c.braking*.8;
      this.longitudinalVelocity+=clamp(desired-this.longitudinalVelocity,-rate*dt,rate*dt);
    }
    const speed=this.longitudinalVelocity;
    const steeringInput=v.playerMode?clamp(controls.steer,-1,1):clamp(angleDelta(v.steeringTarget,v.root.rotation.y)*1.8,-1,1);
    const maxSteer=clamp(c.steering*.38*(1-Math.abs(speed)/Math.max(c.maxSpeed,1)*.55),.12,.55);
    this.steeringAngle=steeringInput*maxSteer;
    const yawRate=Math.tan(this.steeringAngle)/c.wheelbase*speed;
    v.root.rotation.y+=yawRate*dt;
    v.root.position.x+=Math.sin(v.root.rotation.y)*speed*dt;
    v.root.position.z+=Math.cos(v.root.rotation.y)*speed*dt;
    const collision=this.collision.resolve(v,previous);
    if(collision.collided)this.longitudinalVelocity*=.1;
    v.speed=this.longitudinalVelocity;
    this.suspensionPhase+=dt*(3+Math.abs(speed)*.35);
    v.root.position.y=Math.sin(this.suspensionPhase)*c.suspension*.035*Math.min(1,Math.abs(speed)/4);
    for(const wheel of v.wheels){
      wheel.rotation.x+=speed*dt/Math.max(.1,wheel.userData.radius??.34);
      if(wheel.userData.front)wheel.rotation.y=this.steeringAngle*.55;
    }
    if(Math.abs(this.longitudinalVelocity)<.025)this.longitudinalVelocity=0;
    return {speed:this.longitudinalVelocity,collided:collision.collided,steering:this.steeringAngle};
  }
  update(deltaSeconds) {
    this.accumulator+=Math.min(Math.max(deltaSeconds,0),.1);
    let steps=0,last={speed:this.longitudinalVelocity,collided:false,steering:this.steeringAngle};
    while(this.accumulator>=this.fixedStep&&steps<this.maxSubSteps){last=this.step(this.fixedStep);this.accumulator-=this.fixedStep;steps++;}
    if(steps===this.maxSubSteps)this.accumulator=Math.min(this.accumulator,this.fixedStep);
    return last;
  }
  reset(){this.accumulator=0;this.longitudinalVelocity=0;this.vehicle.speed=0;}
}
