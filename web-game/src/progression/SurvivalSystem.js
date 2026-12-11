export class SurvivalSystem {
  constructor(state = {}) {
    this.hunger = 100;
    this.thirst = 100;
    this.elapsed = 0;
    this.restore(state);
  }

  static isValidState(state) {
    return Boolean(state && typeof state === 'object' &&
      Number.isFinite(state.hunger) && state.hunger >= 0 && state.hunger <= 100 &&
      Number.isFinite(state.thirst) && state.thirst >= 0 && state.thirst <= 100);
  }

  update(deltaSeconds) {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return this.snapshot();
    const dt = Math.min(deltaSeconds, 1);
    this.elapsed += dt;
    this.hunger = Math.max(0, this.hunger - dt * 0.045);
    this.thirst = Math.max(0, this.thirst - dt * 0.075);
    return this.snapshot();
  }

  consumeWater() {
    if (this.thirst >= 100) return false;
    this.thirst = Math.min(100, this.thirst + 45);
    return true;
  }

  consumeMeal() {
    if (this.hunger >= 100) return false;
    this.hunger = Math.min(100, this.hunger + 40);
    return true;
  }

  snapshot() {
    return {
      hunger: Math.round(this.hunger * 10) / 10,
      thirst: Math.round(this.thirst * 10) / 10,
      hungerLevel: this.hunger <= 20 ? 'low' : this.hunger <= 50 ? 'medium' : 'good',
      thirstLevel: this.thirst <= 20 ? 'low' : this.thirst <= 50 ? 'medium' : 'good'
    };
  }

  serialize() {
    return { hunger: this.hunger, thirst: this.thirst };
  }

  restore(state) {
    if (!SurvivalSystem.isValidState(state)) return false;
    this.hunger = state.hunger;
    this.thirst = state.thirst;
    return true;
  }
}
