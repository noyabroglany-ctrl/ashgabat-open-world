export class InventoryItem {
  constructor(definition,quantity=1){if(!definition||typeof definition.id!=='string'||!Number.isInteger(quantity)||quantity<1)throw new TypeError('Invalid inventory item');Object.assign(this,definition,{itemId:definition.id,quantity});delete this.id;}
  toJSON(){return {itemId:this.itemId,quantity:this.quantity};}
}
