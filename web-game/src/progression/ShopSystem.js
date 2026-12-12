export const SHOP_ITEMS = Object.freeze([
  { id: 'bike', name: 'Welosiped', description: 'Şäherde şahsy ulag hökmünde saklanýar.', price: 180, unique: true },
  { id: 'cityMap', name: 'Şäher kartasy', description: 'Şäheri öwrenmek üçin kolleksiýa kartasy.', price: 25, unique: true },
  { id: 'water', name: 'Suw', description: 'Suwsuzlygy 45 birlik azaldýar.', price: 5, unique: false },
  { id: 'meal', name: 'Naharlanmaly toplum', description: 'Açlygy 40 birlik azaldýar.', price: 15, unique: false }
]);

export class ShopSystem {
  constructor() {
    this.inventory = Object.fromEntries(SHOP_ITEMS.map((item) => [item.id, 0]));
  }

  getItem(itemId) {
    return SHOP_ITEMS.find((item) => item.id === itemId) ?? null;
  }

  canPurchase(itemId, balance) {
    const item = this.getItem(itemId);
    if (!item || !Number.isFinite(balance) || balance < item.price) return false;
    if (item.unique && this.inventory[itemId] > 0) return false;
    return true;
  }

  purchase(itemId, economy) {
    const item = this.getItem(itemId);
    if (!item || !economy || !this.canPurchase(itemId, economy.balance)) return false;
    if (typeof economy.purchase === 'function') { if (!economy.purchase(itemId, item.price)) return false; }
    else economy.balance -= item.price;
    this.inventory[itemId] += 1;
    return { id: item.id, name: item.name, price: item.price, quantity: this.inventory[itemId], balance: economy.balance };
  }

  use(itemId, survival) {
    if (!survival || !Number.isInteger(this.inventory[itemId]) || this.inventory[itemId] <= 0) return false;
    let used = false;
    if (itemId === 'water') used = survival.consumeWater();
    else if (itemId === 'meal') used = survival.consumeMeal();
    if (!used) return false;
    this.inventory[itemId] -= 1;
    return true;
  }

  serialize() {
    return { ...this.inventory };
  }

  restore(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
    const next = Object.fromEntries(SHOP_ITEMS.map((item) => [item.id, 0]));
    for (const [id, quantity] of Object.entries(data)) {
      const item = this.getItem(id);
      if (!item || !Number.isInteger(quantity) || quantity < 0 || quantity > 999 || (item.unique && quantity > 1)) return false;
      next[id] = quantity;
    }
    this.inventory = next;
    return true;
  }
}
