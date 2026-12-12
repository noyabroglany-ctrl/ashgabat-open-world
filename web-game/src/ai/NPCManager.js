import * as THREE from 'three';
import { NavigationSystem } from './NavigationSystem.js';
import { NPCController } from './NPCController.js';
import { NPC_TYPES } from './NPCProfiles.js';
import { NPCScheduleSystem } from './NPCScheduleSystem.js';
import { NPCPopulationSystem } from './NPCPopulationSystem.js';
import { NPCModelLibrary } from './NPCModelLibrary.js';
import { NPCDebugOverlay } from './NPCDebugOverlay.js';
import { setInteriorNPCState } from '../interiors/InteriorNPCs.js';

const COLORS = [0x416a83, 0x8a6848, 0x526c55, 0x6f557a, 0x9a714b, 0x3f6870, 0x71818c, 0x806b58];
const WAITING = [{ x: 4, z: -100 }, { x: 96, z: 100 }, { x: 96, z: -100 }];

export class NPCManager {
  constructor(scene, district, trafficLights, options = {}) {
    this.scene = scene;
    this.navigation = new NavigationSystem(district);
    this.trafficLights = trafficLights;
    this.materials = COLORS.map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.88 }));
    this.population = new NPCPopulationSystem(options.quality ?? 'medium');
    this.schedule = new NPCScheduleSystem();
    this.modelLibrary = options.modelLibrary ?? new NPCModelLibrary(options.characterModel);
    this.dialogueSystem = null;
    this.interiorManager = null;
    this.trafficManager = null;
    this.pool = [];
    this.activeCount = 0;
    this.quality = options.quality ?? 'medium';
    this.elapsed = 0;
    this.scheduleElapsed = 0;
    this.debugElapsed = 0;
    this.updateTimeMs = 0;
    this.busRiders = new Map();
    for (let i = 0; i < 20; i++) {
      const npcType = NPC_TYPES[i % NPC_TYPES.length];
      const route = this.navigation.walkRoutes[i % this.navigation.walkRoutes.length] ?? [{ x: 0, z: 0 }, { x: 8, z: 0 }];
      const npc = new NPCController(scene, route, i, this.materials, {
        npcType,
        dailySchedule: this.schedule.getSchedule(npcType),
        modelLibrary: this.modelLibrary
      });
      this.pool.push(npc);
      npc.originalRoute = route.map((point) => ({ x: point.x, z: point.z }));
      npc.root.visible = false;
    }
    WAITING.forEach((point, i) => {
      const npc = this.pool[i];
      npc.root.position.set(point.x + 1.5, 0, point.z + 1.5);
      npc.setState('waiting', 6 + i * 2);
      npc.currentLocation = 'Awtobus duralgasy';
    });
    [{ x: 39, z: 39 }, { x: 61, z: 61 }].forEach((point, i) => {
      const npc = this.pool[i + 3];
      npc.root.position.set(point.x, 0, point.z);
      npc.setState('sitting', 12 + i * 4);
      npc.currentLocation = 'Merkezi seýilgäh';
    });
    this.debug = new NPCDebugOverlay(scene, options.uiRoot ?? globalThis.document?.querySelector?.('#game-root'));
    if (globalThis.location?.search?.includes('npcDebug=1')) this.debug.setEnabled(true);
    this.setQuality(this.quality);
    if (options.loadModels !== false) {
      this.modelLibrary.load().then(() => {
        for (const npc of this.pool) this.modelLibrary.attach(npc);
      }).catch((error) => console.warn('[NPCManager] GLB unavailable; articulated fallback models retained.', error));
    }
    globalThis.addEventListener?.('keydown', (event) => {
      if (event.key === 'F3' && !event.repeat) this.debug.setEnabled(!this.debug.enabled);
    });
  }

  setDialogueSystem(dialogueSystem) { this.dialogueSystem = dialogueSystem; }
  setInteriorManager(manager) { this.interiorManager = manager; }
  setTrafficManager(manager) { this.trafficManager = manager; }

  setQuality(level) {
    this.population.setLevel(level);
    this.quality = this.population.level;
    this.activeCount = this.population.getLimit();
    const lodDistance = this.quality === 'low' ? 42 : this.quality === 'high' ? 105 : 72;
    this.pool.forEach((npc, index) => {
      npc.active = index < this.activeCount;
      npc.lodDistance = lodDistance;
      if (!npc.scheduleHidden && !this.busRiders.has(npc.npcId) && !npc._insideBuilding) npc.root.visible = npc.active;
    });
  }

  findWorkBuilding(npc) {
    const buildings = this.interiorManager?.buildings ?? [];
    if (!buildings.length) return null;
    const preferred = ({
      officeWorker: ['office'], student: ['office'], securityStaff: ['office', 'hotel'],
      shopkeeper: ['shop'], restaurantWorker: ['restaurant'], deliveryWorker: ['shop', 'restaurant']
    })[npc.npcType] ?? [];
    const candidates = buildings.filter((building) => preferred.includes(building.type));
    const list = candidates.length ? candidates : buildings;
    return list.reduce((best, building) => {
      const d = Math.hypot(building.entry.x - npc.root.position.x, building.entry.z - npc.root.position.z);
      return !best || d < best.distance ? { building, distance: d } : best;
    }, null)?.building ?? null;
  }

  findHomeBuilding(npc) {
    const buildings = this.interiorManager?.buildings ?? [];
    const candidates = buildings.filter((building) => building.type === 'apartment' || building.type === 'hotel');
    return candidates.reduce((best, building) => {
      const d = Math.hypot(building.entry.x - npc.root.position.x, building.entry.z - npc.root.position.z);
      return !best || d < best.distance ? { building, distance: d } : best;
    }, null)?.building ?? null;
  }

  updateSchedules(timeOfDay) {
    for (let i = 0; i < this.activeCount; i++) {
      const npc = this.pool[i];
      const result = this.schedule.resolve(npc.npcType, timeOfDay);
      npc.scheduleState = result.state;
      if (this.busRiders.has(npc.npcId) || npc._enteringBuilding || npc._exitingBuilding) continue;

      if (result.state === 'goingHome') {
        if (npc._insideBuilding && npc.destinationBuilding?.type !== 'apartment' && npc.destinationBuilding?.type !== 'hotel') {
          const exit = npc.destinationBuilding?.entry;
          if (exit) npc.root.position.set(exit.x + 1.4, 0, exit.z + 1.4);
          npc.root.visible = true;
          npc.scheduleHidden = false;
          npc._insideBuilding = false;
          npc._exitingBuilding = true;
          npc.route = npc.originalRoute.map((point) => ({ ...point }));
          npc.targetIndex = 0;
          npc.setState('exitingBuilding', 0.85);
          npc.currentLocation = 'Iş ýerinden çykýar';
          continue;
        }
        if (npc._insideBuilding) {
          npc.scheduleHidden = true;
          npc.root.visible = false;
          npc.setState('goingHome');
          continue;
        }
        if (npc.commutingToHome) continue;
        const home = this.findHomeBuilding(npc);
        if (home) {
          npc.destinationBuilding = home;
          const path = this.navigation.findPath(npc.root.position, home.entry);
          npc.route = [{ x: npc.root.position.x, z: npc.root.position.z }, ...path, { x: home.entry.x + 1.4, z: home.entry.z + 1.4 }];
          npc.targetIndex = 1;
          npc.commutingToHome = true;
          npc.scheduleHidden = false;
          npc.setState('walking');
          npc.currentLocation = 'Öýe barýar';
        } else {
          npc.scheduleHidden = true;
          npc.root.visible = false;
          npc.setState('goingHome');
        }
        continue;
      }

      if (npc._insideBuilding && result.state === 'working') {
        npc.scheduleHidden = true;
        npc.root.visible = false;
        npc.setState('working');
        npc.currentLocation = npc.destinationBuilding?.name ?? 'Iş ýeri';
        continue;
      }

      if (npc._insideBuilding && result.state !== 'working') {
        const entry = npc.destinationBuilding?.entry;
        if (entry) npc.root.position.set(entry.x + 1.4, 0, entry.z + 1.4);
        npc.root.visible = true;
        npc.scheduleHidden = false;
        npc.route = npc.originalRoute.map((point) => ({ ...point }));
        npc.targetIndex = 0;
        npc._insideBuilding = false;
        npc._exitingBuilding = true;
        npc.setState('exitingBuilding', 0.85);
        npc.currentLocation = 'Şäher köçesi';
        continue;
      }

      if ((npc.commutingToWork && result.state !== 'working') || (npc.commutingToHome && result.state !== 'goingHome')) {
        npc.commutingToWork = false;
        npc.commutingToHome = false;
        npc.destinationBuilding = null;
        npc.route = npc.originalRoute.map((point) => ({ ...point }));
        npc.targetIndex = 0;
      }

      npc.scheduleHidden = false;
      if (result.state === 'working') {
        if (npc.commutingToWork) continue;
        const building = this.findWorkBuilding(npc);
        if (building) {
          npc.destinationBuilding = building;
          const path = this.navigation.findPath(npc.root.position, building.entry);
          npc.route = [
            { x: npc.root.position.x, z: npc.root.position.z },
            ...path,
            { x: building.entry.x + 1.4, z: building.entry.z + 1.4 }
          ];
          npc.targetIndex = 1;
          npc.commutingToWork = true;
          npc.setState('walking');
          npc.currentLocation = 'Iş ýerine barýar';
        } else {
          npc.setState('working');
          npc.currentLocation = 'Iş ýeri';
        }
        continue;
      }

      if (npc.state === 'goingHome' || npc.state === 'working' || npc.state === 'sitting' || npc.state === 'walking') {
        if (npc.state !== result.state) npc.setState(result.state);
      }
      if (result.state === 'sitting') npc.currentLocation = 'Seýilgäh';
      else if (result.state === 'walking') npc.currentLocation = 'Şäher köçesi';
      else if (result.state === 'shopping') npc.currentLocation = 'Söwda merkezi';
    }
    this.syncInteriorSchedules(timeOfDay);
  }

  handleBuildingTransitions(npc) {
    if ((npc.commutingToWork || npc.commutingToHome) && npc.destinationBuilding) {
      const entry = npc.destinationBuilding.entry;
      const distance = Math.hypot(entry.x + 1.4 - npc.root.position.x, entry.z + 1.4 - npc.root.position.z);
      if (distance < 2.2) {
        npc.commutingToWork = false;
        npc.commutingToHome = false;
        npc._enteringBuilding = true;
        npc.setState('enteringBuilding', 0.85);
      }
    }
    if (npc._enteringBuilding && npc.stateMachine.remaining <= 0) {
      npc._enteringBuilding = false;
      npc._insideBuilding = true;
      npc.scheduleHidden = true;
      npc.root.visible = false;
      npc.currentLocation = npc.destinationBuilding?.name ?? 'Binanyň içinde';
    }
    if (npc._exitingBuilding && npc.stateMachine.remaining <= 0) {
      npc._exitingBuilding = false;
      npc.setState('walking');
    }
  }

  syncInteriorSchedules(timeOfDay) {
    const active = this.interiorManager?.active;
    if (!active?.npcs) return;
    for (const npc of active.npcs) {
      const role = npc.userData?.role;
      const state = role === 'customer' ? (timeOfDay >= 10 && timeOfDay < 20 ? 'walk' : 'idle') :
        role === 'shopkeeper' || role === 'worker' || role === 'receptionist' || role === 'staff'
          ? (timeOfDay >= 8 && timeOfDay < 23 ? 'talk' : 'idle') : 'idle';
      if (npc.userData?.state !== state) {
        npc.userData.state = state;
        setInteriorNPCState(npc, state === 'talk' ? 'talk' : state === 'walk' ? 'walk' : 'idle');
        npc.userData.arms?.forEach((arm, i) => { arm.rotation.x = i ? -0.12 : 0.12; });
      }
    }
  }

  update(dt, playerPosition, timeOfDay = 12, buses = null) {
    const started = globalThis.performance?.now?.() ?? Date.now();
    this.elapsed += dt;
    this.scheduleElapsed += dt;
    if (this.scheduleElapsed >= 2 || this.elapsed === dt) {
      this.scheduleElapsed = 0;
      this.updateSchedules(timeOfDay);
    }
    const visible = this.pool.filter((npc) => npc.active && npc.root.visible);
    const vehicles = this.trafficManager?.vehicles ?? [];
    for (let i = 0; i < this.activeCount; i++) {
      const npc = this.pool[i];
      if (!npc.active || npc.scheduleHidden) continue;
      const distance = Math.hypot(npc.root.position.x - playerPosition.x, npc.root.position.z - playerPosition.z);
      const interval = distance > 80 ? 0.55 : distance > 38 ? 0.2 : 0;
      npc._throttleElapsed = (npc._throttleElapsed ?? 0) + dt;
      npc._throttle = (npc._throttle ?? 0) - dt;
      if (npc._throttle > 0) continue;
      npc._throttle = interval;
      const updateDt = Math.min(npc._throttleElapsed, 0.5);
      npc._throttleElapsed = 0;
      try {
        npc.update(updateDt, this.navigation, this.trafficLights, playerPosition, this.elapsed, visible, vehicles);
        this.handleBuildingTransitions(npc);
      } catch (error) {
        npc.setState('idle', 2);
        console.warn('[NPCManager] NPC update failed:', npc.npcId, error);
      }
    }
    this.resolveCrowdCollisions(visible);
    this.updateTransit(buses, dt);
    this.debugElapsed += dt;
    if (this.debugElapsed >= 0.25) {
      this.debugElapsed = 0;
      this.debug.update(this.pool, { updateMs: this.updateTimeMs });
    }
    this.updateTimeMs = (globalThis.performance?.now?.() ?? Date.now()) - started;
  }

  resolveCrowdCollisions(npcs) {
    const cellSize = 2;
    const cells = new Map();
    for (const npc of npcs) {
      if (!npc.root.visible) continue;
      const key = Math.floor(npc.root.position.x / cellSize) + ':' + Math.floor(npc.root.position.z / cellSize);
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(npc);
    }
    for (const npc of npcs) {
      if (!npc.root.visible) continue;
      const cx = Math.floor(npc.root.position.x / cellSize), cz = Math.floor(npc.root.position.z / cellSize);
      for (let x = cx - 1; x <= cx + 1; x++) for (let z = cz - 1; z <= cz + 1; z++) {
        for (const other of cells.get(x + ':' + z) ?? []) {
          if (other === npc || other.index < npc.index) continue;
          const dx = other.root.position.x - npc.root.position.x, dz = other.root.position.z - npc.root.position.z;
          const d = Math.hypot(dx, dz);
          if (d > 0 && d < 0.78) {
            const push = (0.78 - d) * 0.5;
            npc.root.position.x -= dx / d * push;
            npc.root.position.z -= dz / d * push;
            other.root.position.x += dx / d * push;
            other.root.position.z += dz / d * push;
          }
        }
      }
    }
  }

  updateTransit(buses, dt = 1 / 60) {
    if (!buses || !this.pool.length) return;
    const stopIndex = buses.currentStop;
    if (stopIndex >= 0 && buses.wait > 0) {
      const stop = buses.stops[stopIndex];
      for (const npc of this.pool) {
        if (!npc.active || this.busRiders.has(npc.npcId) || npc.state !== 'waiting') continue;
        const distance = Math.hypot(npc.root.position.x - stop.x, npc.root.position.z - stop.z);
        if (distance > 5.5) continue;
        npc.setState('boardingBus', 0.8);
        this.busRiders.set(npc.npcId, { npc, targetStop: (stopIndex + 1) % buses.stops.length, phase: 'boarding', elapsed: 0 });
      }
    }
    for (const [id, rider] of this.busRiders) {
      rider.elapsed += Math.max(0, dt);
      if (rider.phase === 'boarding' && rider.elapsed >= 0.8) {
        rider.phase = 'riding';
        rider.npc.setState('idle');
        rider.npc.root.visible = false;
      } else if (rider.phase === 'riding' && stopIndex === rider.targetStop && buses.wait > 0) {
        const stop = buses.stops[stopIndex];
        rider.npc.root.position.set(stop.x + 4.5, 0, stop.z + 4.5);
        rider.npc.root.visible = true;
        rider.npc.setState('leavingBus', 0.8);
        rider.phase = 'leaving';
        rider.elapsed = 0;
      } else if (rider.phase === 'leaving' && rider.elapsed >= 0.8) {
        rider.npc.setState('walking');
        this.busRiders.delete(id);
      }
    }
  }

  getNearest(position, maxDistance = 3.2) {
    let nearest = null, best = maxDistance;
    for (let i = 0; i < this.activeCount; i++) {
      const npc = this.pool[i];
      if (!npc.root.visible || !npc.active) continue;
      const distance = Math.hypot(npc.root.position.x - position.x, npc.root.position.z - position.z);
      if (distance < best) { best = distance; nearest = npc; }
    }
    return nearest;
  }

  openDialogue(npc, topic = 'general') {
    if (!npc) return false;
    npc.setState('talking', 5);
    const data = this.dialogueSystem?.open(npc, topic);
    return data?.text ?? npc.talk();
  }

  dispose() {
    this.debug.dispose();
    this.pool.forEach((npc) => npc.dispose());
    this.materials.forEach((material) => material.dispose());
  }
}
