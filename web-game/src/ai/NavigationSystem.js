const ROAD = [-200, -100, 0, 100, 200];

export class NavigationSystem {
  constructor(district) {
    this.district = district;
    this.walkRoutes = this.createWalkRoutes();
    this.crossings = ROAD.flatMap((x) => ROAD.map((z) => ({ x, z, radius: 8 })));
    this.routeRefreshDistance = 2.5;
  }

  createWalkRoutes() {
    const routes = [];
    for (const x of ROAD) for (const z of ROAD) {
      const route = [
        { x: x - 34, z: z - 34 }, { x: x + 34, z: z - 34 },
        { x: x + 34, z: z + 34 }, { x: x - 34, z: z + 34 }
      ];
      if (route.every((point) => !this.district.collides({ x: point.x, y: 0, z: point.z }, 0.5))) routes.push(route);
    }
    routes.push([{ x: 32, z: 32 }, { x: 68, z: 32 }, { x: 68, z: 68 }, { x: 32, z: 68 }]);
    routes.push([{ x: 35, z: 50 }, { x: 65, z: 50 }, { x: 50, z: 65 }, { x: 50, z: 35 }]);
    routes.push([{ x: -200, z: -34 }, { x: -200, z: 34 }]);
    routes.push([{ x: 0, z: -34 }, { x: 0, z: 34 }]);
    return routes;
  }

  findPath(start, goal) {
    let best = null, score = Infinity;
    for (const route of this.walkRoutes) {
      if (!route.length) continue;
      const nearest = (point) => route.reduce((a, b) =>
        Math.hypot(b.x - point.x, b.z - point.z) < Math.hypot(a.x - point.x, a.z - point.z) ? b : a, route[0]);
      const a = nearest(start), b = nearest(goal);
      const cost = Math.hypot(a.x - start.x, a.z - start.z) + Math.hypot(b.x - goal.x, b.z - goal.z);
      if (cost < score) { score = cost; best = route; }
    }
    if (!best) return [];
    const path = [...best];
    if (Math.hypot(path.at(-1).x - start.x, path.at(-1).z - start.z) <
        Math.hypot(path[0].x - start.x, path[0].z - start.z)) path.reverse();
    return path.map((point) => ({ x: point.x, z: point.z }));
  }

  getSafeStep(current, proposed, lights, npc, vehicles = []) {
    const crossing = this.isCrossing(proposed);
    if (crossing && !this.canCross(proposed, lights)) return { waiting: true, blocked: false, position: null };
    for (const entry of vehicles) {
      const vehicle = entry?.vehicle ?? entry;
      const position = vehicle?.root?.position;
      if (!vehicle?.root?.visible || !position) continue;
      const distance = Math.hypot(proposed.x - position.x, proposed.z - position.z);
      if (distance < 2.4) return { waiting: true, blocked: false, position: null };
    }
    if (!this.isBuildingBlocked(proposed, 0.42)) return { waiting: false, blocked: false, position: proposed };
    const dx = proposed.x - current.x, dz = proposed.z - current.z;
    const length = Math.hypot(dx, dz) || 1;
    const candidates = [
      { x: proposed.x - dz / length * 0.9, z: proposed.z + dx / length * 0.9 },
      { x: proposed.x + dz / length * 0.9, z: proposed.z - dx / length * 0.9 },
      { x: current.x - dz / length * 0.65, z: current.z + dx / length * 0.65 }
    ];
    const safe = candidates.find((point) => !this.isBuildingBlocked(point, 0.42));
    return safe ? { waiting: false, blocked: false, position: safe } : { waiting: false, blocked: true, position: null };
  }

  isBuildingBlocked(point, radius = 0.55) {
    return this.district.collides({ x: point.x, y: 0, z: point.z }, radius);
  }

  isCrossing(point) {
    return this.crossings.find((crossing) => Math.hypot(crossing.x - point.x, crossing.z - point.z) < crossing.radius) ?? null;
  }

  canCross(point, lights) {
    const crossing = this.isCrossing(point);
    return !crossing || lights?.isPedestrianGreen(crossing.x, crossing.z) !== false;
  }

  getRegion(position) {
    const x = Number(position?.x) || 0, z = Number(position?.z) || 0;
    if (x >= 15 && x <= 85 && z >= 15 && z <= 85) return 'Merkezi seýilgäh';
    if (Math.abs(x) <= 120 && Math.abs(z) <= 120) return 'Şäher merkezi';
    return 'Ýaşaýyş etraby';
  }

  static distance(a, b) { return Math.hypot(a.x - b.x, a.z - b.z); }
}
