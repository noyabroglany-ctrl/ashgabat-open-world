import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {generateInterior} from './InteriorGenerator.js';
export class InteriorLoader{
 constructor(){this.gltf=new GLTFLoader();this.characterPromise=null;this.interiorPromises=new Map();}
 createProcedural(options){return generateInterior(options);}
 loadGLB(url){return new Promise((resolve,reject)=>this.gltf.load(url,g=>resolve(g.scene),undefined,reject));}
 loadCharacterTemplate(url='/assets/characters/player.glb'){
  if(!this.characterPromise)this.characterPromise=Promise.resolve().then(()=>this.gltf.loadAsync(url)).catch(error=>{this.characterPromise=null;throw error;});
  return this.characterPromise;
 }
 loadInteriorAsset(type,url='/assets/interiors/'+type+'.glb'){
  if(!this.interiorPromises.has(type))this.interiorPromises.set(type,Promise.resolve().then(()=>this.gltf.loadAsync(url)).catch(error=>{this.interiorPromises.delete(type);throw error;}));
  return this.interiorPromises.get(type);
 }
 dispose(root){if(!root)return;root.traverse(o=>{if(o.isMesh&&!o.userData.sharedAssetGeometry)o.geometry?.dispose?.();});root.removeFromParent();}
 disposeAssets(){for(const promise of this.interiorPromises.values())promise.then(gltf=>gltf.scene.traverse(o=>{if(o.isMesh){o.geometry?.dispose?.();const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>m?.dispose?.());}})).catch(()=>{});this.interiorPromises.clear();}
}
