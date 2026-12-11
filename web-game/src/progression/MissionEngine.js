export class MissionEngine {
  constructor(definitions = []) {
    this.definitions = definitions.map((mission) => ({
      ...mission,
      objectives: mission.objectives.map((objective) => ({ ...objective }))
    }));
    this.progressState = {};
    this.completed = [];
    this.rewardTotal = 0;
    this.activeId = this.definitions[0]?.id ?? null;
  }
  get active() { return this.definitions.find((mission) => mission.id === this.activeId && !this.completed.includes(mission.id)) ?? null; }
  progress(objectiveId) { return this.progressState[this.activeId]?.[objectiveId] ?? 0; }
  record(type, amount = 1) {
    const mission = this.active;
    if (!mission || !Number.isFinite(amount) || amount <= 0) return false;
    const objective = mission.objectives.find((item) => item.type === type && (this.progressState[mission.id]?.[item.id] ?? 0) < item.target);
    if (!objective) return false;
    const state = this.progressState[mission.id] ?? (this.progressState[mission.id] = {});
    state[objective.id] = Math.min(objective.target, (state[objective.id] ?? 0) + amount);
    if (mission.objectives.every((item) => (state[item.id] ?? 0) >= item.target)) {
      this.completed.push(mission.id);
      this.rewardTotal += Math.max(0, Number(mission.reward) || 0);
      this.activeId = this.definitions.find((item) => !this.completed.includes(item.id))?.id ?? null;
      return true;
    }
    return false;
  }
  status() {
    const mission = this.active;
    if (!mission) return null;
    const progress = this.progressState[mission.id] ?? {};
    return {
      id: mission.id,
      title: mission.title,
      reward: Math.max(0, Number(mission.reward) || 0),
      objectives: mission.objectives.map((objective) => ({
        id: objective.id,
        type: objective.type,
        current: progress[objective.id] ?? 0,
        target: objective.target,
        complete: (progress[objective.id] ?? 0) >= objective.target
      }))
    };
  }
  claimedRewards() { return this.rewardTotal; }
  serialize() { return { activeId: this.activeId, progress: structuredClone(this.progressState), completed: [...this.completed], rewardTotal: this.rewardTotal }; }
  restore(data) {
    if (!data || typeof data !== 'object' || !Array.isArray(data.completed) || !data.progress || typeof data.progress !== 'object' || !Number.isFinite(data.rewardTotal) || data.rewardTotal < 0) return false;
    const validIds = new Set(this.definitions.map((item) => item.id));
    if (data.activeId !== null && !validIds.has(data.activeId)) return false;
    if (data.completed.some((id) => !validIds.has(id))) return false;
    for (const [missionId, values] of Object.entries(data.progress)) {
      const mission = this.definitions.find((item) => item.id === missionId);
      if (!mission || !values || typeof values !== 'object') return false;
      for (const [objectiveId, value] of Object.entries(values)) {
        const objective = mission.objectives.find((item) => item.id === objectiveId);
        if (!objective || !Number.isInteger(value) || value < 0 || value > objective.target) return false;
      }
    }
    this.activeId = data.activeId;
    this.progressState = structuredClone(data.progress);
    this.completed = [...new Set(data.completed)];
    this.rewardTotal = data.rewardTotal;
    return true;
  }
}