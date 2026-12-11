import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {generateInterior} from './InteriorGenerator.js';
export class InteriorLoader{
 constructor(){this.gltf=new GLTFLoader();this.characterPromise=null;}
 createProcedural(options){return generateInterior(options);}
 loadGLB(url){return new Promise((resolve,reject)=>this.gltf.load(url,g=>resolve(g.scene),undefined,reject));}
 loadCharacterTemplate(url='/assets/characters/player.glb'){
  if(!this.characterPromise)this.characterPromise=Promise.resolve().then(()=>this.gltf.loadAsync(url)).catch(error=>{this.characterPromise=null;throw error;});
  return this.characterPromise;
 }
 dispose(root){if(!root)return;root.traverse(o=>{if(o.isMesh&&!o.userData.sharedAssetGeometry)o.geometry?.dispose?.();});root.removeFromParent();}
}
