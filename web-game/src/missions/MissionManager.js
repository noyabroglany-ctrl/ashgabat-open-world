import { MissionProgress } from './MissionProgress.js';
import { MissionRewards } from './MissionRewards.js';
import { MissionValidator } from './MissionValidator.js';
export class MissionManager {
  constructor(definitions = [], options = {}) {
    if (!definitions.every(MissionValidator.validateDefinition)) throw new TypeError('Invalid mission definition');
    this.definitions = definitions.map((item) => structuredClone(item));
    this.byId = new Map(this.definitions.map((item) => [item.id, item]));
    this.states = Object.fromEntries(this.definitions.map((item, index) => [item.id, index === 0 || item.sideQuest ? 'Available' : 'Locked']));
    this.progress = Object.fromEntries(this.definitions.map((item) => [item.id, new MissionProgress(item)]));
    this.activeId = null; this.completed = []; this.rewards = options.rewards ?? new MissionRewards(); this.onComplete = options.onComplete ?? (() => {});
  }
  get active() { return this.byId.get(this.activeId) ?? null; }
  start(id) {
    const mission = this.byId.get(id);
    if (!mission || !['Available','Offered','Paused'].includes(this.states[id])) return false;
    if (this.activeId && this.activeId !== id && this.states[this.activeId] === 'Active') return false;
    this.activeId = id; this.states[id] = 'Active'; return true;
  }
  offer(id) { if (!this.byId.has(id) || this.states[id] !== 'Available') return false; this.states[id] = 'Offered'; return true; }
  pause() { if (!this.activeId || this.states[this.activeId] !== 'Active') return false; this.states[this.activeId] = 'Paused'; return true; }
  resume() { return this.activeId ? this.start(this.activeId) : false; }
  abandon() { if (!this.activeId || !['Active','Paused'].includes(this.states[this.activeId])) return false; this.states[this.activeId] = 'Abandoned'; this.activeId = null; return true; }
  fail() { if (!this.activeId || this.states[this.activeId] !== 'Active') return false; this.states[this.activeId] = 'Failed'; this.activeId = null; return true; }
  record(type, payload = {}, amount = 1) {
    const mission = this.active; if (!mission || this.states[mission.id] !== 'Active') return false;
    const changed = this.progress[mission.id].record(type, payload, amount);
    if (!changed) return false;
    if (this.progress[mission.id].complete()) this.complete(mission.id);
    return true;
  }
  complete(id = this.activeId, economy = null) {
    const mission = this.byId.get(id);
    if (!mission || !this.progress[id].complete() || this.states[id] !== 'Active') return false;
    this.states[id] = 'Completed'; this.completed.push(id);
    const reward = this.rewards.grant(mission.rewards, economy);
    for (const unlocked of mission.unlocks ?? []) if (this.states[unlocked] === 'Locked') this.states[unlocked] = 'Available';
    if (mission.repeatable) { this.states[id] = 'Available'; this.progress[id] = new MissionProgress(mission); }
    if (this.activeId === id) this.activeId = null;
    this.onComplete({ mission, reward }); return true;
  }
  status() {
    const mission = this.active; if (!mission) return null;
    const progress = this.progress[mission.id];
    return { id: mission.id, title: mission.title, description: mission.description, briefing: mission.briefing ?? '', rewards: mission.rewards ?? {}, sideQuest: Boolean(mission.sideQuest), chapter: mission.chapter ?? null, state: this.states[mission.id], objectives: mission.objectives.map((item) => ({ ...item, current: progress.values[item.id], complete: progress.values[item.id] >= item.target })) };
  }
  snapshot() { return { version: 1, states: { ...this.states }, progress: Object.fromEntries(Object.entries(this.progress).map(([id, value]) => [id, value.snapshot()])), activeId: this.activeId, completed: [...this.completed], rewards: this.rewards.snapshot() }; }
  restore(snapshot) {
    if (!MissionValidator.validateSnapshot(snapshot, this.definitions) || (snapshot.activeId !== null && !this.byId.has(snapshot.activeId)) || !Array.isArray(snapshot.completed) || snapshot.completed.some((id) => !this.byId.has(id)) || !snapshot.rewards) return false;
    const previous = this.snapshot();
    for (const [id, state] of Object.entries(snapshot.states)) this.states[id] = state;
    for (const [id, values] of Object.entries(snapshot.progress)) if (!this.progress[id].restore(values)) { this.restore(previous); return false; }
    if (!this.rewards.restore(snapshot.rewards)) { this.restore(previous); return false; }
    this.activeId = snapshot.activeId; this.completed = [...new Set(snapshot.completed)]; return true;
  }
}
