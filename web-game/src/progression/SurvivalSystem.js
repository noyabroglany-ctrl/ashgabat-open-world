export class SurvivalSystem {
  constructor(state = {}) { this.hunger = 100; this.thirst = 100; this.energy = 100; this.elapsed = 0; this.restore(state); }
  static isValidState(state) {
    return Boolean(state && typeof state === 'object' &&
      Number.isFinite(state.hunger) && state.hunger >= 0 && state.hunger <= 100 &&
      Number.isFinite(state.thirst) && state.thirst >= 0 && state.thirst <= 100 &&
      (state.energy === undefined || (Number.isFinite(state.energy) && state.energy >= 0 && state.energy <= 100)));
  }
  update(deltaSeconds, { running = false, resting = false } = {}) {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return this.snapshot();
    const dt = Math.min(deltaSeconds, 1); this.elapsed += dt;
    this.hunger = Math.max(0, this.hunger - dt * 0.045);
    this.thirst = Math.max(0, this.thirst - dt * 0.075);
    if (resting) this.energy = Math.min(100, this.energy + dt * 18);
    else if (running && this.energy > 0) this.energy = Math.max(0, this.energy - dt * 11);
    else this.energy = Math.min(100, this.energy + dt * 3);
    return this.snapshot();
  }
  consumeWater(amount = 45) {
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100 || this.thirst >= 100) return false;
    this.thirst = Math.min(100, this.thirst + amount); return true;
  }
  consumeMeal(amount = 40) {
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100 || this.hunger >= 100) return false;
    this.hunger = Math.min(100, this.hunger + amount); return true;
  }
  getMovementEffects() {
    const hungerPenalty = this.hunger <= 0 ? 0.12 : this.hunger <= 20 ? 0.08 : 0;
    const thirstPenalty = this.thirst <= 0 ? 0.2 : this.thirst <= 20 ? 0.12 : 0;
    return { speedMultiplier: Math.max(0.55, 1 - hungerPenalty - thirstPenalty), canRun: this.energy > 0 };
  }
  snapshot() {
    return {
      hunger: Math.round(this.hunger * 10) / 10, thirst: Math.round(this.thirst * 10) / 10,
      energy: Math.round(this.energy * 10) / 10,
      hungerLevel: this.hunger <= 20 ? 'low' : this.hunger <= 50 ? 'medium' : 'good',
      thirstLevel: this.thirst <= 20 ? 'low' : this.thirst <= 50 ? 'medium' : 'good',
      energyLevel: this.energy <= 20 ? 'low' : this.energy <= 50 ? 'medium' : 'good'
    };
  }
  serialize() { return { hunger: this.hunger, thirst: this.thirst, energy: this.energy }; }
  restore(state) {
    if (!SurvivalSystem.isValidState(state)) return false;
    this.hunger = state.hunger; this.thirst = state.thirst; this.energy = state.energy ?? 100; return true;
  }
}
