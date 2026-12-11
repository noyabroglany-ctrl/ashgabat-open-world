import * as THREE from 'three';
export class InteriorLighting{
 constructor(root,quality='medium'){
  this.root=root;this.quality=quality;this.daylight=1;this.lights=[];
  for(let i=0;i<4;i++){
   const light=new THREE.PointLight(0xffe4bd,0,15,2);
   light.position.set(-4+(i%2)*8,3.05,-3+Math.floor(i/2)*6);
   light.castShadow=false;light.shadow.mapSize.set(512,512);root.add(light);this.lights.push(light);
  }
  this.fill=new THREE.HemisphereLight(0xe8f3ff,0x7b6b59,.5);root.add(this.fill);
  this.setQuality(quality);this.setDaylight(1);
 }
 setQuality(level){
  this.quality=level;const count=level==='low'?1:level==='high'?4:2;
  const base=level==='low'?.52:level==='high'?1.08:.78;
  this.lights.forEach((light,index)=>{light.visible=index<count;light.intensity=index<count?base:0;light.castShadow=level==='high'&&index===0;});
  this.baseIntensity=base;this.fill.intensity=level==='low'?.5:level==='high'?.9:.72;
  this.setDaylight(this.daylight);
 }
 setDaylight(value){
  this.daylight=Math.max(0,Math.min(1,Number(value)||0));
  const nightBoost=1+(1-this.daylight)*.72;
  this.lights.forEach((light,index)=>{if(index<(this.quality==='low'?1:this.quality==='high'?4:2))light.intensity=this.baseIntensity*nightBoost;});
  this.fill.intensity=(this.quality==='low'?.5:this.quality==='high'?.9:.72)*(.75+this.daylight*.25);
 }
}
