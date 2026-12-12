export const NPC_POPULATION_LIMITS = Object.freeze({ low: 7, medium: 13, high: 20 });

export class NPCPopulationSystem {
  constructor(level = 'medium') {
    this.level = Object.hasOwn(NPC_POPULATION_LIMITS, level) ? level : 'medium';
  }

  setLevel(level) {
    if (!Object.hasOwn(NPC_POPULATION_LIMITS, level)) return false;
    this.level = level;
    return true;
  }

  getLimit() { return NPC_POPULATION_LIMITS[this.level]; }

  getRegion(position) {
    const x = Number(position?.x) || 0, z = Number(position?.z) || 0;
    if (x >= 15 && x <= 85 && z >= 15 && z <= 85) return 'park';
    if (Math.abs(x) <= 120 && Math.abs(z) <= 120) return 'cityCenter';
    return 'residential';
  }

  getRegionalTarget(position) {
    const base = this.getLimit();
    const region = this.getRegion(position);
    const factor = region === 'cityCenter' ? 1 : region === 'park' ? 0.72 : 0.58;
    return { region, target: Math.max(2, Math.round(base * factor)) };
  }
}
