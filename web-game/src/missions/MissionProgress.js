export class MissionProgress {
  constructor(definition) { this.definition = definition; this.values = Object.fromEntries(definition.objectives.map((item) => [item.id, 0])); }
  record(type, payload = {}, amount = 1) {
    if (!Number.isFinite(amount) || amount <= 0) return false;
    let changed = false;
    for (const [index, objective] of this.definition.objectives.entries()) {
      if (objective.type !== type || this.values[objective.id] >= objective.target) continue;
      const blockedBySequence = this.definition.objectives.slice(0, index).some((previous) => !previous.parallel && this.values[previous.id] < previous.target);
      if (blockedBySequence && !objective.parallel) continue;
      if (payload.objectiveId && payload.objectiveId !== objective.id) continue;
      if (objective.npcId && objective.npcId !== payload.npcId) continue;
      if (objective.vehicle && objective.vehicle !== payload.vehicle) continue;
      if (objective.interaction && objective.interaction !== payload.interaction) continue;
      this.values[objective.id] = Math.min(objective.target, this.values[objective.id] + amount);
      changed = true;
      if (!objective.parallel) break;
    }
    return changed;
  }
  complete() { return this.definition.objectives.every((item) => this.values[item.id] >= item.target); }
  snapshot() { return { ...this.values }; }
  restore(values) {
    if (!values || typeof values !== 'object') return false;
    for (const objective of this.definition.objectives) {
      const value = values[objective.id] ?? 0;
      if (!Number.isInteger(value) || value < 0 || value > objective.target) return false;
    }
    this.values = Object.fromEntries(this.definition.objectives.map((item) => [item.id, values[item.id] ?? 0]));
    return true;
  }
}
