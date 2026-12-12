import {INVENTORY_CATEGORIES} from './InventoryRegistry.js';
export class InventoryValidator {
 static definition(d){return Boolean(d&&typeof d.id==='string'&&typeof d.name==='string'&&INVENTORY_CATEGORIES.includes(d.category)&&typeof d.description==='string'&&Number.isFinite(d.weight)&&d.weight>=0&&Number.isSafeInteger(d.sellPrice)&&d.sellPrice>=0&&Number.isSafeInteger(d.purchasePrice)&&d.purchasePrice>=0&&typeof d.stackable==='boolean'&&typeof d.rarity==='string');}
 static quantity(n,max=999){return Number.isSafeInteger(n)&&n>0&&n<=max;}
 static snapshot(d,registry,slots=40,weightLimit=100){if(!d||d.version!==1||!Array.isArray(d.items)||!d.equipped||typeof d.equipped!=='object'||Array.isArray(d.equipped))return false;const ids=new Set();let weight=0;for(const e of d.items){const item=registry.get(e?.itemId);if(!item||ids.has(e.itemId)||!this.quantity(e.quantity,item.maxStack??(item.stackable?999:1)))return false;ids.add(e.itemId);weight+=item.weight*e.quantity;}if(ids.size>slots||weight>weightLimit)return false;for(const [slot,id] of Object.entries(d.equipped)){const item=registry.get(id);if(!item||item.equipSlot!==slot||!ids.has(id))return false;}return true;}
}
