const STATES = new Set(['Locked', 'Available', 'Offered', 'Active', 'Paused', 'Completed', 'Failed', 'Abandoned']);
const TYPES = new Set(['ReachLocation', 'TalkToNPC', 'EnterBuilding', 'ExitBuilding', 'CollectObject', 'DeliverPackage', 'DriveToLocation', 'VisitMultipleLocations', 'TakePhoto', 'WaitUntilTime', 'CompleteInteraction', 'BoardVehicle', 'ExitVehicle']);
export class MissionValidator {
  static validateDefinition(mission) {
    if (!mission || typeof mission.id !== 'string' || !mission.id || typeof mission.title !== 'string' || !Array.isArray(mission.objectives) || !mission.objectives.length) return false;
    const ids = new Set();
    for (const objective of mission.objectives) {
      if (!objective || typeof objective.id !== 'string' || ids.has(objective.id) || !TYPES.has(objective.type) || !Number.isInteger(objective.target) || objective.target < 1) return false;
      ids.add(objective.id);
    }
    return true;
  }
  static validateSnapshot(snapshot, definitions) {
    if (!snapshot || snapshot.version !== 1 || !snapshot.states || typeof snapshot.states !== 'object' || !snapshot.progress || typeof snapshot.progress !== 'object') return false;
    const ids = new Set(definitions.map((item) => item.id));
    for (const [id, state] of Object.entries(snapshot.states)) if (!ids.has(id) || !STATES.has(state)) return false;
    for (const [id, values] of Object.entries(snapshot.progress)) {
      const mission = definitions.find((item) => item.id === id);
      if (!mission || !values || typeof values !== 'object') return false;
      for (const [objectiveId, value] of Object.entries(values)) {
        const objective = mission.objectives.find((item) => item.id === objectiveId);
        if (!objective || !Number.isInteger(value) || value < 0 || value > objective.target) return false;
      }
    }
    return true;
  }
}
