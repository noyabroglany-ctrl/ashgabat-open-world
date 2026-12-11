import * as THREE from 'three';
export class VehicleCamera {
  constructor(camera,collisionObjects=[],options={}){this.camera=camera;this.collisionObjects=collisionObjects;this.distance=options.distance??8.5;this.height=options.height??2.7;this.lookHeight=options.lookHeight??1.55;this.yawOffset=0;this.pitch=.12;this.position=new THREE.Vector3();this.target=new THREE.Vector3();this.raycaster=new THREE.Raycaster();}
  update(vehicle,dt){
    if(!vehicle)return;const speed=Math.abs(vehicle.speed??0),distance=this.distance+Math.min(3,speed*.055);
    this.target.set(vehicle.root.position.x,vehicle.root.position.y+this.lookHeight,vehicle.root.position.z);
    const yaw=vehicle.root.rotation.y+Math.PI+this.yawOffset,horizontal=Math.cos(this.pitch)*distance;
    this.position.set(this.target.x+Math.sin(yaw)*horizontal,this.target.y+this.height+Math.sin(this.pitch)*distance,this.target.z+Math.cos(yaw)*horizontal);
    const direction=this.position.clone().sub(this.target);this.raycaster.set(this.target,direction.clone().normalize());this.raycaster.far=direction.length();
    const hits=this.raycaster.intersectObjects(this.collisionObjects,false);
    if(hits.length)this.position.copy(this.target).addScaledVector(direction.normalize(),Math.max(2,hits[0].distance-.45));
    const alpha=1-Math.pow(.001,Math.min(dt,.05));this.camera.position.lerp(this.position,alpha);this.camera.lookAt(this.target);
  }
  setMode(mode){if(mode==='close'){this.distance=6.2;this.height=2.25;}else if(mode==='wide'){this.distance=12;this.height=3.4;}else{this.distance=8.5;this.height=2.7;}return mode;}
}
