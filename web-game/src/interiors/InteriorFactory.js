import {createInteriorMaterials} from './InteriorMaterials.js';
export class InteriorFactory{
 constructor(quality='medium'){this.quality=quality;this.materials=createInteriorMaterials(quality);}
 setQuality(level){
  this.quality=level;const low=level==='low',high=level==='high',m=this.materials;
  m.floor.roughness=low?.98:high?.76:.88;m.wall.roughness=low?.98:high?.82:.92;
  m.wood.roughness=high?.58:.78;m.metal.metalness=high?.72:.42;m.metal.roughness=high?.28:.5;
  m.glass.roughness=high?.12:.24;m.screen.emissiveIntensity=high?.75:low?.12:.28;
  Object.values(m).forEach(material=>material.needsUpdate=true);
 }
 dispose(){Object.values(this.materials).forEach(material=>material.dispose?.());}
}
