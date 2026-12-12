export const NPC_STATES = Object.freeze([
  'idle', 'walking', 'running', 'waiting', 'sitting', 'standing', 'lookingAround',
  'talking', 'shopping', 'working', 'enteringBuilding', 'exitingBuilding',
  'boardingBus', 'leavingBus', 'goingHome', 'turning'
]);

const STATE_SET = new Set(NPC_STATES);

export class NPCStateMachine {
  constructor(initialState = 'idle') {
    this.state = STATE_SET.has(initialState) ? initialState : 'idle';
    this.previousState = null;
    this.remaining = 0;
    this.elapsed = 0;
    this.transitionCount = 0;
  }

  setState(nextState, duration = 0) {
    if (!STATE_SET.has(nextState)) return false;
    if (this.state === nextState && this.remaining > 0) return true;
    if (this.state !== nextState) {
      this.previousState = this.state;
      this.state = nextState;
      this.transitionCount++;
    }
    this.remaining = Math.max(0, Number(duration) || 0);
    this.elapsed = 0;
    return true;
  }

  update(deltaSeconds) {
    const dt = Math.max(0, Math.min(0.25, Number(deltaSeconds) || 0));
    this.elapsed += dt;
    if (this.remaining <= 0) return false;
    this.remaining = Math.max(0, this.remaining - dt);
    return this.remaining === 0;
  }

  snapshot() {
    return { state: this.state, previousState: this.previousState, remaining: this.remaining, elapsed: this.elapsed };
  }
}
