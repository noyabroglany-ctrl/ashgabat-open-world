export class AssetRegistry {
  constructor() { this.factories = new Map(); }
  register(id, factory, metadata = {}) {
    if (!id || typeof factory !== 'function') throw new TypeError('Asset registration requires an id and factory');
    this.factories.set(id, { factory, metadata: { ...metadata, assetId: id } });
    return this;
  }
  create(id, options = {}) {
    const entry = this.factories.get(id);
    if (!entry) throw new Error('Unknown procedural asset: ' + id);
    const model = entry.factory(options);
    model.userData.asset = { ...entry.metadata, ...(model.userData.asset ?? {}) };
    model.userData.asset.assetId = id;
    return model;
  }
  has(id) { return this.factories.has(id); }
  list() { return [...this.factories.entries()].map(([id, entry]) => ({ id, ...entry.metadata })); }
}
