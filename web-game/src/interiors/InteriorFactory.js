import {createInteriorMaterials} from './InteriorMaterials.js';
export class InteriorFactory{
 constructor(quality='medium'){this.quality=quality;this.materials=createInteriorMaterials(quality);}
 setQuality(level){this.quality=level;}
 dispose(){Object.values(this.materials).forEach(material=>material.dispose?.());}
}
