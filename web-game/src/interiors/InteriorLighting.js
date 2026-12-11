import * as THREE from 'three';
export class InteriorLighting{
 constructor(root,quality='medium'){this.lights=[];const n=quality==='low'?1:quality==='high'?4:2;for(let i=0;i<n;i++){const l=new THREE.PointLight(0xffe4bd,quality==='high'?1.15:.8,15,2);l.position.set(-4+(i%2)*8,3.05,-3+Math.floor(i/2)*6);root.add(l);this.lights.push(l);}const fill=new THREE.HemisphereLight(0xe8f3ff,0x7b6b59,quality==='low'?.55:.8);root.add(fill);this.fill=fill;}
 setDaylight(v){const boost=1+(1-Math.max(0,Math.min(1,v)))*.3;for(const l of this.lights)l.intensity=.8*boost;}
}
