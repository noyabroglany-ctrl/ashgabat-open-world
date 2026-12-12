export const MISSION_EVENT_TYPES = Object.freeze(['ReachLocation','TalkToNPC','EnterBuilding','ExitBuilding','CollectObject','DeliverPackage','DriveToLocation','VisitMultipleLocations','TakePhoto','WaitUntilTime','CompleteInteraction','BoardVehicle','ExitVehicle']);
export function distance2D(a, b) { return Math.hypot((a?.x ?? 0) - (b?.x ?? 0), (a?.z ?? 0) - (b?.z ?? 0)); }
export function objectiveReached(objective, position) {
  if (!objective?.location || !position) return false;
  return distance2D(position, objective.location) <= (objective.radius ?? 5);
}
