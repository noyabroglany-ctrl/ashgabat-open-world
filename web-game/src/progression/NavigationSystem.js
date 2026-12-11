export class NavigationSystem {
  constructor(waypoints = []) { this.waypoints = new Map(); this.activeId = null; waypoints.forEach((point) => this.addWaypoint(point)); this.activeId = this.waypoints.keys().next().value ?? null; }
  addWaypoint(point) {
    if (!point || typeof point.id !== 'string' || !point.id || typeof point.name !== 'string' || !Number.isFinite(point.x) || !Number.isFinite(point.z)) return false;
    this.waypoints.set(point.id, { ...point });
    return true;
  }
  setWaypoint(pointOrId) {
    const id = typeof pointOrId === 'string' ? pointOrId : pointOrId?.id;
    if (typeof pointOrId === 'object' && !this.addWaypoint(pointOrId)) return false;
    if (!this.waypoints.has(id)) return false;
    this.activeId = id;
    return true;
  }
  clear() { this.activeId = null; return true; }
  read(position) {
    const waypoint = this.waypoints.get(this.activeId);
    if (!waypoint || !position || !Number.isFinite(position.x) || !Number.isFinite(position.z)) return null;
    const dx = waypoint.x - position.x, dz = waypoint.z - position.z;
    return { waypoint, distance: Math.hypot(dx, dz), heading: Math.atan2(dx, dz) };
  }
}