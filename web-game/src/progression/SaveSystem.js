const KEY = 'ashgabat.openworld.save.v1';
function finiteTree(value) {
  if (typeof value === 'number') return Number.isFinite(value);
  if (Array.isArray(value)) return value.every(finiteTree);
  if (value && typeof value === 'object') return Object.values(value).every(finiteTree);
  return value === null || ['string', 'boolean'].includes(typeof value);
}
export class SaveSystem {
  constructor(storage = globalThis.localStorage, key = KEY) { this.storage = storage; this.key = key; }
  save(snapshot) {
    if (!this.storage || !snapshot || typeof snapshot !== 'object' || !finiteTree(snapshot)) return false;
    try {
      this.storage.setItem(this.key, JSON.stringify({ version: 1, ...snapshot }));
      return true;
    } catch { return false; }
  }
  load() {
    if (!this.storage) return null;
    try {
      const raw = this.storage.getItem(this.key);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.version !== 1 || !finiteTree(data)) return null;
      return data;
    } catch { return null; }
  }
  clear() { try { this.storage?.removeItem(this.key); return true; } catch { return false; } }
}