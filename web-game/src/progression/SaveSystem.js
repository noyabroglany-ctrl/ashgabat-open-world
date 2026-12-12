const KEY='ashgabat.openworld.save.v1';
function finiteTree(v){if(typeof v==='number')return Number.isFinite(v);if(Array.isArray(v))return v.every(finiteTree);if(v&&typeof v==='object')return Object.values(v).every(finiteTree);return v===null||['string','boolean'].includes(typeof v);}
export class SaveSystem {
 constructor(storage=globalThis.localStorage,key=KEY){this.storage=storage;this.key=key;}
 save(snapshot){if(!this.storage||!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot)||!finiteTree(snapshot))return false;try{this.storage.setItem(this.key,JSON.stringify({...snapshot,version:2}));return true;}catch{return false;}}
 load(){if(!this.storage)return null;try{const raw=this.storage.getItem(this.key);if(!raw)return null;const d=JSON.parse(raw);return d&&[1,2].includes(d.version)&&finiteTree(d)?d:null;}catch{return null;}}
 clear(){try{this.storage?.removeItem(this.key);return true;}catch{return false;}}
}
