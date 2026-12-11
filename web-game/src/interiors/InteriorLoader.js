import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {generateInterior} from './InteriorGenerator.js';
export class InteriorLoader{
 constructor(){this.gltf=new GLTFLoader();}
 createProcedural(options){return generateInterior(options);}
 loadGLB(url){return new Promise((resolve,reject)=>this.gltf.load(url,g=>resolve(g.scene),undefined,reject));}
 dispose(root){if(!root)return;root.traverse(o=>{if(!o.isMesh)return;o.geometry?.dispose?.();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose?.());else o.material?.dispose?.();});root.removeFromParent();}
}
