export class EconomySystem {
  constructor(balance = 250) {
    this.balance = Number.isFinite(balance) && balance >= 0 ? Math.floor(balance) : 0;
    this.owned = [];
  }
  add(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return false;
    this.balance += Math.floor(amount);
    return true;
  }
  buy(itemId, price) {
    if (typeof itemId !== 'string' || !itemId.trim() || !Number.isFinite(price) || price <= 0 || this.owned.includes(itemId) || this.balance < price) return false;
    this.balance -= Math.floor(price);
    this.owned.push(itemId);
    return true;
  }
  serialize() { return { balance: this.balance, owned: [...this.owned] }; }
  restore(data) {
    if (!data || !Number.isInteger(data.balance) || data.balance < 0 || !Array.isArray(data.owned) || data.owned.some((id) => typeof id !== 'string' || !id.trim())) return false;
    this.balance = data.balance;
    this.owned = [...new Set(data.owned)];
    return true;
  }
}