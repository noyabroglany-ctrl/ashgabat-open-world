import {InventoryItem} from './InventoryItem.js';import {InventoryValidator} from './InventoryValidator.js';
export class InventoryManager {
 constructor(registry,{maxSlots=40,maxWeight=100,onChange=()=>{}}={}){if(!registry?.get)throw new TypeError('InventoryRegistry required');this.registry=registry;this.maxSlots=maxSlots;this.maxWeight=maxWeight;this.items=new Map();this.equipped=new Map();this.listeners=new Set();if(onChange)this.listeners.add(onChange);}
 subscribe(fn){if(typeof fn!=='function')return()=>{};this.listeners.add(fn);return()=>this.listeners.delete(fn);}
 emit(){for(const fn of this.listeners){try{fn(this.snapshot());}catch{}}}
 get count(){return this.items.size;}
 get(id){const e=this.items.get(id),d=this.registry.get(id);return e&&d?new InventoryItem(d,e.quantity):null;}
 list(category=null){return [...this.items.keys()].map(id=>this.get(id)).filter(x=>x&&(!category||x.category===category));}
 get totalWeight(){return this.list().reduce((s,x)=>s+x.weight*x.quantity,0);}
 canAdd(id,n=1){const d=this.registry.get(id);if(!d||!InventoryValidator.quantity(n,d.maxStack??(d.stackable?999:1)))return false;const current=this.items.get(id)?.quantity??0,max=d.maxStack??(d.stackable?999:1);return current+n<=max&&(current>0||this.items.size<this.maxSlots)&&this.totalWeight+d.weight*n<=this.maxWeight;}
 add(id,n=1){if(!this.canAdd(id,n))return false;this.items.set(id,{quantity:(this.items.get(id)?.quantity??0)+n});this.emit();return this.get(id);}
 remove(id,n=1,{force=false}={}){const item=this.get(id);if(!item||!InventoryValidator.quantity(n,item.quantity)||(item.protected&&!force))return false;const q=item.quantity-n;if(q)this.items.set(id,{quantity:q});else{this.items.delete(id);for(const [slot,key] of this.equipped)if(key===id)this.equipped.delete(slot);}this.emit();return true;}
 changeQuantity(id,n){const item=this.get(id),d=this.registry.get(id);if(!item||!InventoryValidator.quantity(n,d.maxStack??(d.stackable?999:1)))return false;if(n>item.quantity&&!this.canAdd(id,n-item.quantity))return false;this.items.set(id,{quantity:n});this.emit();return true;}
 use(id,effect){const item=this.get(id);if(!item||!['Food','Drink'].includes(item.category)||typeof effect!=='function'||!effect(item))return false;return this.remove(id,1);}
 equip(id){const item=this.get(id);if(!item||!item.equipSlot||!['Clothing','Accessories'].includes(item.category))return false;this.equipped.set(item.equipSlot,id);this.emit();return true;}
 unequip(slot){if(!this.equipped.has(slot))return false;this.equipped.delete(slot);this.emit();return true;}
 sell(id,n,economy){const item=this.get(id);if(!item||item.protected||!Number.isSafeInteger(n)||n<1||n>item.quantity||item.sellPrice<=0||!economy?.add)return false;const total=item.sellPrice*n;if(!Number.isSafeInteger(total)||!economy.add(total,item.name+' satyldy',{type:'sale'}))return false;if(!this.remove(id,n)){economy.remove?.(total,'Satuw yzyna gaýtaryldy');return false;}return {itemId:id,quantity:n,total};}
 snapshot(){return {version:1,items:[...this.items].map(([itemId,e])=>({itemId,quantity:e.quantity})),equipped:Object.fromEntries(this.equipped)};}
 serialize(){return this.snapshot();}
 restore(d){if(!InventoryValidator.snapshot(d,this.registry,this.maxSlots,this.maxWeight))return false;this.items=new Map(d.items.map(e=>[e.itemId,{quantity:e.quantity}]));this.equipped=new Map(Object.entries(d.equipped));this.emit();return true;}
}
