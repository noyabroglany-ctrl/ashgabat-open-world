export class MissionRewards {
  constructor() { this.level = 1; this.xp = 0; this.money = 0; this.reputation = 0; this.achievements = []; this.unlockedLocations = []; this.unlockedVehicles = []; this.unlockedOutfits = []; }
  grant(rewards = {}, economy = null) {
    const money = Math.max(0, Number(rewards.money) || 0), xp = Math.max(0, Number(rewards.xp) || 0);
    this.money += money; this.xp += xp; this.reputation += Math.max(0, Number(rewards.reputation) || 0);
    if (money && economy?.add) economy.add(money);
    this.level = Math.max(1, Math.floor(this.xp / 250) + 1);
    for (const [field, target] of [['locations', 'unlockedLocations'], ['vehicles', 'unlockedVehicles'], ['outfits', 'unlockedOutfits'], ['achievements', 'achievements']]) {
      for (const value of rewards[field] ?? []) if (typeof value === 'string' && !this[target].includes(value)) this[target].push(value);
    }
    return { money, xp, level: this.level, reputation: this.reputation };
  }
  snapshot() { return { level: this.level, xp: this.xp, money: this.money, reputation: this.reputation, achievements: [...this.achievements], unlockedLocations: [...this.unlockedLocations], unlockedVehicles: [...this.unlockedVehicles], unlockedOutfits: [...this.unlockedOutfits] }; }
  restore(data) {
    if (!data || !Number.isInteger(data.level) || data.level < 1 || !['xp','money','reputation'].every((key) => Number.isFinite(data[key]) && data[key] >= 0)) return false;
    for (const key of ['achievements','unlockedLocations','unlockedVehicles','unlockedOutfits']) if (!Array.isArray(data[key]) || data[key].some((item) => typeof item !== 'string')) return false;
    Object.assign(this, { level: data.level, xp: data.xp, money: data.money, reputation: data.reputation, achievements: [...data.achievements], unlockedLocations: [...data.unlockedLocations], unlockedVehicles: [...data.unlockedVehicles], unlockedOutfits: [...data.unlockedOutfits] });
    return true;
  }
}
