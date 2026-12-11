export const SHOP_ITEMS = Object.freeze([
  { id: 'bike', name: 'Welosiped', description: 'Şäherde şahsy ulag hökmünde saklanýar.', price: 180, unique: true },
  { id: 'cityMap', name: 'Şäher kartasy', description: 'Şäheri öwrenmek üçin kolleksiýa kartasy.', price: 25, unique: true },
  { id: 'water', name: 'Suw', description: 'Ýol üçin suw — sumkada saklanýar.', price: 5, unique: false },
  { id: 'meal', name: 'Naharlanmaly toplum', description: 'Ýol üçin iýmit — sumkada saklanýar.', price: 15, unique: false }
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
    economy.balance -= item.price;
    this.inventory[itemId] += 1;
    return { id: item.id, name: item.name, price: item.price, quantity: this.inventory[itemId], balance: economy.balance };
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
