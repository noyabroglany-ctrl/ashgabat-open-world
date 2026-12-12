import { MissionManager } from './MissionManager.js';
import { MissionMarkers } from './MissionMarkers.js';
import { MissionUI } from './MissionUI.js';
import { MISSION_DEFINITIONS } from './MissionRegistry.js';
import { objectiveReached } from './MissionObjectives.js';
export class MissionController {
  constructor({ root, scene, economy, definitions = MISSION_DEFINITIONS, onChange = () => {} }) {
    this.economy = economy; this.onChange = onChange;
    this.manager = new MissionManager(definitions, { onComplete: ({ mission, reward }) => {
      if (reward.money && this.economy?.add) this.economy.add(reward.money);
      this.ui?.notify('Wezipe tamamlandy · +' + reward.money + ' TMT · +' + reward.xp + ' XP');
      this.onChange({ type: 'complete', mission, reward });
      const next = (mission.unlocks ?? []).find((id) => this.manager.states[id] === 'Available');
      if (next) this.manager.start(next);
      this.refreshMarker(); this.ui?.render();
    } });
    this.markers = new MissionMarkers(scene); this.ui = new MissionUI(root, this.manager, { startMission: (id) => { const started = this.manager.start(id); if (started) { this.visited = new Set(); this.refreshMarker(); this.ui.render(); } return started; }, onChange: () => { this.refreshMarker(); this.ui.render(); } });
    this.manager.start(definitions.find((item) => !item.sideQuest)?.id);
    this.refreshMarker(); this.ui.render();
  }
  record(type, payload = {}, amount = 1) { const changed = this.manager.record(type, payload, amount); if (changed) { this.refreshMarker(); this.ui.render(); } return changed; }
  update(position, time = 0) {
    const mission = this.manager.active;
    if (mission) for (const objective of mission.objectives) {
      if (this.manager.active?.id !== mission.id) break;
      if (objective.type === 'ReachLocation' && objectiveReached(objective, position)) this.record('ReachLocation', { objectiveId: objective.id });
      if (objective.type === 'DriveToLocation' && objectiveReached(objective, position) && position?.inVehicle) this.record('DriveToLocation', { objectiveId: objective.id });
      if (objective.type === 'VisitMultipleLocations') for (const [index, location] of (objective.locations ?? []).entries()) {
        const key = objective.id + ':' + index;
        if (!this.visited?.has(key) && objectiveReached({ location, radius: location.radius }, position)) { this.visited ??= new Set(); this.visited.add(key); this.record('VisitMultipleLocations', { objectiveId: objective.id }); }
      }
      if (objective.type === 'WaitUntilTime' && Number.isFinite(objective.hour) && time >= objective.hour) this.record('WaitUntilTime', { objectiveId: objective.id });
    }
    const currentMission = this.manager.active;
    const targets = (currentMission?.objectives ?? []).flatMap((item) => [item.location, ...(item.locations ?? [])].filter(Boolean));
    this.ui.setDistance(targets.length && position ? Math.min(...targets.map((point) => Math.hypot(position.x - point.x, position.z - point.z))) : NaN);
    this.markers.update(time); this.ui.render();
  }
  refreshMarker() {
    this.markers.clear(); const mission = this.manager.active; if (!mission) return;
    for (const objective of mission.objectives) if (objective.location) this.markers.set(mission.id + ':' + objective.id, objective.location);
    for (const objective of mission.objectives) for (const [index, location] of (objective.locations ?? []).entries()) this.markers.set(mission.id + ':' + objective.id + ':' + index, location);
  }
  getMarkerPoints() { const points = []; for (const objective of this.manager.active?.objectives ?? []) { if (objective.location) points.push(objective.location); for (const location of objective.locations ?? []) points.push(location); } return points; }
  snapshot() { return this.manager.snapshot(); }
  restore(snapshot) { const ok = this.manager.restore(snapshot); if (ok) { this.visited = new Set(); this.refreshMarker(); this.ui.render(); } return ok; }
  dispose() { this.markers.dispose(); this.ui.dispose(); }
}
