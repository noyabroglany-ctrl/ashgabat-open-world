const ITEMS=[
{id:'bike',name:'Welosiped',category:'VehicleKeys',description:'Şahsy welosipediň açary.',icon:'🚲',stackable:false,weight:1,rarity:'common',sellPrice:90,purchasePrice:180,maxStack:1},
{id:'cityMap',name:'Şäher kartasy',category:'Collectibles',description:'Aşgabat şäheriniň kartasy.',icon:'🗺️',stackable:false,weight:.1,rarity:'common',sellPrice:10,purchasePrice:25,maxStack:1},
{id:'water',name:'Arassa suw',category:'Drink',description:'Suwsuzlygy azaltmak üçin.',icon:'💧',stackable:true,weight:.5,rarity:'common',sellPrice:2,purchasePrice:5,maxStack:99},
{id:'meal',name:'Naharly toplum',category:'Food',description:'Açlygy azaltmak üçin.',icon:'🍱',stackable:true,weight:.7,rarity:'common',sellPrice:7,purchasePrice:15,maxStack:99},
{id:'shirtBasic',name:'Ýönekeý köýnek',category:'Clothing',description:'Gündelik geýim.',icon:'👕',equipSlot:'shirt',stackable:false,weight:.3,rarity:'common',sellPrice:20,purchasePrice:45,maxStack:1},
{id:'jacketBasic',name:'Ýeňil penjek',category:'Clothing',description:'Salkyn howa üçin penjek.',icon:'🧥',equipSlot:'jacket',stackable:false,weight:.8,rarity:'common',sellPrice:55,purchasePrice:120,maxStack:1},
{id:'trousersBasic',name:'Gündelik balak',category:'Clothing',description:'Gündelik balak.',icon:'👖',equipSlot:'trousers',stackable:false,weight:.5,rarity:'common',sellPrice:30,purchasePrice:70,maxStack:1},
{id:'shoesBasic',name:'Şäher aýakgaby',category:'Clothing',description:'Şäher aýakgaby.',icon:'👟',equipSlot:'shoes',stackable:false,weight:.6,rarity:'common',sellPrice:35,purchasePrice:85,maxStack:1},
{id:'phoneCharm',name:'Telefon bezegi',category:'Accessories',description:'Şahsy bezeg.',icon:'📱',equipSlot:'accessory',stackable:false,weight:.1,rarity:'uncommon',sellPrice:12,purchasePrice:30,maxStack:1},
{id:'missionParcel',name:'Wezipe bukjasy',category:'MissionItems',description:'Wezipe üçin zerur; satyp ýa pozup bolmaýar.',icon:'📦',stackable:false,weight:.4,rarity:'rare',sellPrice:0,purchasePrice:0,maxStack:1,protected:true},
{id:'souvenir',name:'Aşgabat ýadygärligi',category:'Collectibles',description:'Şäherden ýadygärlik.',icon:'🏛️',stackable:true,weight:.2,rarity:'uncommon',sellPrice:15,purchasePrice:35,maxStack:20},
{id:'miscKey',name:'Goşmaça açar',category:'Miscellaneous',description:'Kömekçi açar.',icon:'🔑',stackable:true,weight:.05,rarity:'common',sellPrice:1,purchasePrice:3,maxStack:10}
];
export const INVENTORY_CATEGORIES=Object.freeze(['Clothing','Food','Drink','Accessories','Collectibles','MissionItems','VehicleKeys','Miscellaneous']);
export class InventoryRegistry {
 constructor(definitions=ITEMS){this.items=new Map();for(const d of definitions){if(!d||typeof d.id!=='string'||this.items.has(d.id))throw new TypeError('Duplicate item');this.items.set(d.id,Object.freeze({...d}));}}
 get(id){const d=this.items.get(id);return d?{...d}:null;}
 has(id){return this.items.has(id);}
 list(category=null){return [...this.items.values()].filter(x=>!category||x.category===category).map(x=>({...x}));}
}
