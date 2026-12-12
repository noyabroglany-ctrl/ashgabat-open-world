import { MissionManager } from './MissionManager.js';
import { MissionMarkers } from './MissionMarkers.js';
import { MissionUI } from './MissionUI.js';
import { MISSION_DEFINITIONS } from './MissionRegistry.js';
import { objectiveReached } from './MissionObjectives.js';

export class MissionController {
  constructor({ root, scene, economy, definitions = MISSION_DEFINITIONS, onChange = () => {} }) {
    this.economy = economy;
    this.onChange = onChange;
    this.visited = new Set();
    this.manager = new MissionManager(definitions, {
      onComplete: ({ mission, reward }) => {
        this.clearVisitedForMission(mission.id);
        if (reward.money && this.economy?.add) this.economy.add(reward.money);
        this.ui?.notify('Wezipe tamamlandy · +' + reward.money + ' TMT · +' + reward.xp + ' XP');
        this.onChange({ type: 'complete', mission, reward });
        const next = (mission.unlocks ?? []).find((id) => this.manager.states[id] === 'Available');
        if (next) this.manager.start(next);
        this.refreshMarker();
        this.ui?.render();
      }
    });
    this.markers = new MissionMarkers(scene);
    this.ui = new MissionUI(root, this.manager, {
      startMission: (id) => {
        const started = this.manager.start(id);
        if (started) {
          this.refreshMarker();
          this.ui.render();
        }
        return started;
      },
      onChange: () => {
        this.refreshMarker();
        this.ui.render();
      }
    });
    this.manager.start(definitions.find((item) => !item.sideQuest)?.id);
    this.refreshMarker();
    this.ui.render();
  }

  record(type, payload = {}, amount = 1) {
    const changed = this.manager.record(type, payload, amount);
    if (changed) {
      this.refreshMarker();
      this.ui.render();
    }
    return changed;
  }

  locationKey(missionId, objectiveId, index) {
    return missionId + ':' + objectiveId + ':' + index;
  }

  clearVisitedForMission(missionId) {
    const prefix = missionId + ':';
    for (const key of this.visited) if (key.startsWith(prefix)) this.visited.delete(key);
  }

  isObjectiveComplete(mission, objective) {
    return (this.manager.progress[mission.id]?.values[objective.id] ?? 0) >= objective.target;
  }

  getPendingTargets(mission = this.manager.active) {
    if (!mission) return [];
    const targets = [];
    for (const objective of mission.objectives) {
      if (this.isObjectiveComplete(mission, objective)) continue;
      if (objective.location) {
        targets.push({ id: mission.id + ':' + objective.id, location: objective.location });
      }
      for (const [index, location] of (objective.locations ?? []).entries()) {
        const key = this.locationKey(mission.id, objective.id, index);
        if (!this.visited.has(key)) targets.push({ id: key, location });
      }
    }
    return targets;
  }

  update(position, time = 0) {
    const mission = this.manager.active;
    if (mission) {
      for (const objective of mission.objectives) {
        if (this.manager.active?.id !== mission.id) break;
        if (this.isObjectiveComplete(mission, objective)) continue;

        if (objective.type === 'ReachLocation' && objectiveReached(objective, position)) {
          this.record('ReachLocation', { objectiveId: objective.id });
        } else if (objective.type === 'DriveToLocation' && position?.inVehicle && objectiveReached(objective, position)) {
          this.record('DriveToLocation', { objectiveId: objective.id });
        } else if (objective.type === 'VisitMultipleLocations') {
          for (const [index, location] of (objective.locations ?? []).entries()) {
            if (this.manager.active?.id !== mission.id) break;
            const key = this.locationKey(mission.id, objective.id, index);
            if (this.visited.has(key) || !objectiveReached({ location, radius: location.radius }, position)) continue;
            this.visited.add(key);
            if (!this.record('VisitMultipleLocations', { objectiveId: objective.id })) {
              this.visited.delete(key);
            }
          }
        } else if (objective.type === 'WaitUntilTime' && Number.isFinite(objective.hour) && time >= objective.hour) {
          this.record('WaitUntilTime', { objectiveId: objective.id });
        }
      }
    }

    const targets = this.getPendingTargets();
    this.ui.setDistance(position && targets.length
      ? Math.min(...targets.map(({ location }) => Math.hypot(position.x - location.x, position.z - location.z)))
      : NaN);
    this.markers.update(time);
    this.ui.render();
  }

  refreshMarker() {
    this.markers.clear();
    for (const target of this.getPendingTargets()) this.markers.set(target.id, target.location);
  }

  getMarkerPoints() {
    return this.getPendingTargets().map(({ location }) => location);
  }

  snapshot() {
    return { ...this.manager.snapshot(), visited: [...this.visited] };
  }

  restore(snapshot) {
    if (!this.manager.restore(snapshot)) return false;

    const validKeys = new Set();
    for (const mission of this.manager.definitions) {
      for (const objective of mission.objectives) {
        for (const [index] of (objective.locations ?? []).entries()) {
          validKeys.add(this.locationKey(mission.id, objective.id, index));
        }
      }
    }

    if (Array.isArray(snapshot.visited)) {
      this.visited = new Set(snapshot.visited.filter((key) => validKeys.has(key)));
    } else {
      // Migration for early Stage 7 saves that stored the count but not visited location IDs.
      this.visited = new Set();
      for (const mission of this.manager.definitions) {
        for (const objective of mission.objectives) {
          if (objective.type !== 'VisitMultipleLocations') continue;
          const completedCount = this.manager.progress[mission.id].values[objective.id] ?? 0;
          for (let index = 0; index < Math.min(completedCount, objective.locations?.length ?? 0); index++) {
            this.visited.add(this.locationKey(mission.id, objective.id, index));
          }
        }
      }
    }

    this.refreshMarker();
    this.ui.render();
    return true;
  }

  dispose() {
    this.markers.dispose();
    this.ui.dispose();
  }
}
