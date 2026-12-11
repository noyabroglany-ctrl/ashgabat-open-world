import * as THREE from 'three';
const PRESETS = {
  clear: { fog: 0x9fc5df, near: 105, far: 390, roughness: null, rain: false, cloud: 0 },
  cloudy: { fog: 0x8998a4, near: 85, far: 310, roughness: 0.94, rain: false, cloud: 0.22 },
  rain: { fog: 0x697b8a, near: 55, far: 225, roughness: 0.38, rain: true, cloud: 0.42 }
};
export class WeatherController {
  constructor(scene, roadMaterial) {
    this.scene=scene; this.roadMaterial=roadMaterial; this.current='clear'; this.elapsed=0;
    this.baseRoughness=roadMaterial.roughness; this.baseRoughnessMap=roadMaterial.roughnessMap;
    this.baseClearcoat=roadMaterial.clearcoat;
    this.baseFogColor=scene.fog?.color?.clone?.()??new THREE.Color(0x9fc5df);
    this.baseBackground=scene.background?.clone?.()??new THREE.Color(0x9fc5df);
    this.precipitation=this.createRain(); scene.add(this.precipitation);
    this.cloudLayer=new THREE.Group(); this.cloudLayer.name='weather-cloud-layer'; this.buildClouds(); scene.add(this.cloudLayer);
    this.setWeather('clear');
  }
  createRain(){
    const count=720,positions=new Float32Array(count*3);
    const random=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v);};
    for(let i=0;i<count;i++){positions[i*3]=(random(i+1)-.5)*100;positions[i*3+1]=random(i+1001)*38;positions[i*3+2]=(random(i+2001)-.5)*100;}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const points=new THREE.Points(geometry,new THREE.PointsMaterial({color:0xc6d9e8,size:.11,transparent:true,opacity:.62,depthWrite:false}));
    points.visible=false;points.frustumCulled=false;return points;
  }
  buildClouds(){
    const material=new THREE.MeshBasicMaterial({color:0x83909a,transparent:true,opacity:.16,depthWrite:false});
    for(let i=0;i<9;i++){const cloud=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),material);cloud.scale.set(18+(i%3)*7,2.2,8+(i%4)*3);cloud.position.set(-180+i*43,43+(i%3)*4,(i%2?1:-1)*(55+(i%4)*28));this.cloudLayer.add(cloud);}
  }
  setWeather(name){
    const preset=PRESETS[name];if(!preset)return false;this.current=name;
    if(this.scene.fog){this.scene.fog.color.setHex(preset.fog);this.scene.fog.near=preset.near;this.scene.fog.far=preset.far;}
    this.roadMaterial.roughness=name==='clear'?this.baseRoughness:preset.roughness;
    this.roadMaterial.roughnessMap=name==='rain'?null:this.baseRoughnessMap;
    if(this.roadMaterial.clearcoat!==undefined)this.roadMaterial.clearcoat=name==='rain'?.42:this.baseClearcoat;
    if(this.scene.background?.isColor)this.scene.background.copy(this.baseBackground).lerp(new THREE.Color(preset.fog),name==='clear'?0:name==='cloudy'?.22:.42);
    this.precipitation.visible=preset.rain;this.cloudLayer.visible=preset.cloud>0;
    this.cloudLayer.children.forEach(cloud=>{cloud.material.opacity=preset.cloud*.42;});
    return true;
  }
  cycle(){const order=['clear','cloudy','rain'];return this.setWeather(order[(order.indexOf(this.current)+1)%order.length]);}
  update(dt,focus){
    const preset=PRESETS[this.current];
    if(this.scene.fog)this.scene.fog.color.setHex(preset.fog);
    if(this.current!=='rain')return;
    this.elapsed+=dt;this.precipitation.position.set(focus.x,0,focus.z);
    const positions=this.precipitation.geometry.attributes.position;
    for(let i=0;i<positions.count;i++){let y=positions.getY(i)-dt*25;if(y<0)y+=38;positions.setY(i,y);}
    positions.needsUpdate=true;this.cloudLayer.position.x=Math.sin(this.elapsed*.015)*4;
  }
  dispose(){
    this.scene.remove(this.precipitation,this.cloudLayer);this.roadMaterial.roughness=this.baseRoughness;this.roadMaterial.roughnessMap=this.baseRoughnessMap;
    if(this.roadMaterial.clearcoat!==undefined)this.roadMaterial.clearcoat=this.baseClearcoat;
    if(this.scene.fog)this.scene.fog.color.copy(this.baseFogColor);if(this.scene.background?.isColor)this.scene.background.copy(this.baseBackground);
    this.precipitation.geometry.dispose();this.precipitation.material.dispose();
    for(const cloud of this.cloudLayer.children)cloud.geometry.dispose();this.cloudLayer.children[0]?.material.dispose();
  }
}
