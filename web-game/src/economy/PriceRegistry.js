const DEFAULTS=Object.freeze({bike:180,cityMap:25,water:5,meal:15,shirtBasic:45,jacketBasic:120,trousersBasic:70,shoesBasic:85});
export class PriceRegistry {
  constructor(overrides={}){this.prices=new Map(Object.entries({...DEFAULTS,...overrides}));}
  get(id){return this.prices.get(id)??null;}
  has(id){return this.prices.has(id);}
  set(id,price){if(typeof id!=='string'||!id.trim()||!Number.isSafeInteger(price)||price<0)return false;this.prices.set(id,price);return true;}
  snapshot(){return Object.fromEntries(this.prices);}
}
