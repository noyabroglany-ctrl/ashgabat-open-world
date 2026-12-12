import * as THREE from 'three';
import { NPCStateMachine } from './NPCStateMachine.js';
import { createNPCMetadata } from './NPCProfiles.js';

const SKIN = [0xc99570, 0xb98261, 0xd4a17b, 0x986d52, 0xe0b18c, 0xa9795c];
const HAIR = [0x241d19, 0x493326, 0x17191c, 0x76583b, 0x2b2928];
const PANTS = [0x354352, 0x4b4140, 0x343c35, 0x59616a];

export class NPCController {
  constructor(scene, route, index, materials, options = {}) {
    this.scene = scene;
    this.route = route?.length ? route : [{ x: 0, z: 0 }, { x: 8, z: 0 }];
    this.index = index;
    this.materials = materials;
    this.metadata = createNPCMetadata(index, options.npcType, options);
    Object.assign(this, this.metadata);
    this.root = new THREE.Group();
    this.root.name = this.npcId;
    this.root.userData.npc = this.metadata;
    this.scene.add(this.root);
    this.speed = this.movementSpeed;
    this.targetIndex = index % this.route.length;
    this.stateMachine = new NPCStateMachine('walking');
    this.stateTime = 0;
    this.active = true;
    this.phase = index * 1.71;
    this.model = null;
    this.mixer = null;
    this.actions = new Map();
    this.currentAction = null;
    this.modelLibrary = options.modelLibrary ?? null;
    this.destination = this.route[this.targetIndex];
    this.buildModel();
    const start = this.route[this.targetIndex];
    this.root.position.set(start.x, 0, start.z);
  }

  get state() { return this.stateMachine.state; }

  buildModel() {
    const group = new THREE.Group();
    group.name = 'npc-fallback-human';
    const skin = new THREE.MeshStandardMaterial({ color: SKIN[this.index % SKIN.length], roughness: 0.9 });
    const hair = new THREE.MeshStandardMaterial({ color: HAIR[this.index % HAIR.length], roughness: 0.95 });
    const shirt = this.materials[this.index % this.materials.length];
    const trousers = new THREE.MeshStandardMaterial({ color: PANTS[this.index % PANTS.length], roughness: 0.98 });
    const shoe = new THREE.MeshStandardMaterial({ color: 0x25282c, roughness: 0.9 });
    this.ownedMaterials = [skin, hair, trousers, shoe];
    const add = (geometry, material, x, y, z, name) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.name = name;
      group.add(mesh);
      return mesh;
    };
    this.torso = add(new THREE.CapsuleGeometry(0.23, 0.56, 5, 9), shirt, 0, 1.02, 0, 'torso');
    this.torso.scale.set(1, 1, 0.72);
    add(new THREE.SphereGeometry(0.165, 14, 12), skin, 0, 1.52, 0, 'head');
    add(new THREE.SphereGeometry(0.17, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.48), hair, 0, 1.59, -0.015, 'hair');
    add(new THREE.SphereGeometry(0.045, 8, 8), skin, -0.17, 1.5, 0, 'left-ear');
    add(new THREE.SphereGeometry(0.045, 8, 8), skin, 0.17, 1.5, 0, 'right-ear');
    this.leftArm = new THREE.Group();
    this.rightArm = new THREE.Group();
    for (const [arm, x] of [[this.leftArm, -0.28], [this.rightArm, 0.28]]) {
      arm.position.set(x, 1.25, 0);
      const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.39, 3, 7), shirt);
      limb.position.y = -0.22;
      arm.add(limb);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), skin);
      hand.position.y = -0.47;
      arm.add(hand);
      group.add(arm);
    }
    this.leftLeg = new THREE.Group();
    this.rightLeg = new THREE.Group();
    for (const [leg, x] of [[this.leftLeg, -0.105], [this.rightLeg, 0.105]]) {
      leg.position.set(x, 0.62, 0);
      const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.43, 3, 7), trousers);
      limb.position.y = -0.25;
      leg.add(limb);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.25), shoe);
      foot.position.set(0, -0.52, 0.055);
      leg.add(foot);
      group.add(leg);
    }
    this.fallback = group;
    this.root.add(group);
    this.root.scale.setScalar(0.98 + (this.index % 5) * 0.012);
  }

  setAnimationState(state) {
    return this.modelLibrary?.setState(this, state) ?? false;
  }

  setState(state, duration = 0) {
    if (!this.stateMachine.setState(state, duration)) return false;
    this.currentState = state;
    this.stateTime = Math.max(0, Number(duration) || 0);
    this.metadata.currentState = state;
    this.setAnimationState(state);
    return true;
  }

  update(dt, navigation, trafficLights, playerPosition, timeSeconds, nearbyNPCs = [], vehicles = []) {
    if (!this.active) return;
    const distance = Math.hypot(this.root.position.x - playerPosition.x, this.root.position.z - playerPosition.z);
    if (distance > 135) { this.root.visible = false; return; }
    this.root.visible = true;
    if (this.model) {
      const distant = distance > (this.lodDistance ?? 72);
      this.model.visible = !distant;
      this.fallback.visible = distant;
    }
    const expired = this.stateMachine.update(dt);
    if (expired && ['talking', 'waiting', 'lookingAround', 'idle', 'turning', 'boardingBus', 'leavingBus', 'enteringBuilding', 'exitingBuilding'].includes(this.state)) {
      this.setState('walking');
    }
    const stationary = ['idle', 'waiting', 'sitting', 'standing', 'lookingAround', 'talking', 'working', 'shopping', 'boardingBus', 'enteringBuilding', 'exitingBuilding', 'goingHome'].includes(this.state);
    if (stationary) {
      this.animateFallback(timeSeconds);
      this.modelLibrary?.update(this, dt);
      return;
    }
    const target = this.route[this.targetIndex];
    if (!target) { this.setState('idle', 1.5); return; }
    this.destination = target;
    this.metadata.currentLocation = navigation.getRegion?.(this.root.position) ?? 'Aşgabat şäheri';
    const dx = target.x - this.root.position.x;
    const dz = target.z - this.root.position.z;
    const length = Math.hypot(dx, dz);
    if (length < 1.1) {
      this.targetIndex = (this.targetIndex + 1) % this.route.length;
      this.destination = this.route[this.targetIndex];
      this.setState('walking');
    } else {
      const pace = this.state === 'running' ? 1.5 : 1;
      const next = {
        x: this.root.position.x + (dx / length) * this.speed * pace * dt,
        z: this.root.position.z + (dz / length) * this.speed * pace * dt
      };
      const safe = navigation.getSafeStep?.(this.root.position, next, trafficLights, this, vehicles) ?? { position: next };
      if (safe.waiting) this.setState('waiting', 0.35);
      else if (safe.blocked || !safe.position) {
        this.targetIndex = (this.targetIndex + 1) % this.route.length;
        this.setState('turning', 0.3);
      } else {
        let proposed = safe.position;
        for (const other of nearbyNPCs) {
          if (other === this || !other.root.visible) continue;
          const ox = proposed.x - other.root.position.x, oz = proposed.z - other.root.position.z;
          const d = Math.hypot(ox, oz);
          if (d > 0 && d < 0.9) {
            const push = (0.9 - d) * 0.55;
            proposed = { x: proposed.x + ox / d * push, z: proposed.z + oz / d * push };
          }
        }
        if (!navigation.isBuildingBlocked(proposed, 0.42)) {
          this.root.position.x = proposed.x;
          this.root.position.z = proposed.z;
          const targetYaw = Math.atan2(dx, dz);
          const delta = Math.atan2(Math.sin(targetYaw - this.root.rotation.y), Math.cos(targetYaw - this.root.rotation.y));
          this.root.rotation.y += delta * Math.min(1, dt * 5.5);
          if (this.state !== 'running') this.setState('walking');
        } else this.setState('turning', 0.3);
      }
    }
    this.animateFallback(timeSeconds);
    this.modelLibrary?.update(this, dt);
  }

  animateFallback(timeSeconds) {
    if (!this.fallback.visible) return;
    const moving = this.state === 'walking' || this.state === 'running' || this.state === 'leavingBus';
    const swing = moving ? Math.sin(timeSeconds * (this.state === 'running' ? 10 : 7) + this.phase) * 0.46 : 0;
    this.leftLeg.rotation.x = swing;
    this.rightLeg.rotation.x = -swing;
    this.leftArm.rotation.x = -swing * 0.72;
    this.rightArm.rotation.x = swing * 0.72;
    this.torso.rotation.x = this.state === 'sitting' ? 0.35 : 0;
    if (this.state === 'sitting') {
      this.leftLeg.rotation.x = -1.05;
      this.rightLeg.rotation.x = -1.05;
      this.leftArm.rotation.x = -0.22;
      this.rightArm.rotation.x = -0.22;
    } else if (this.state === 'working' || this.state === 'talking') {
      this.leftArm.rotation.x = Math.sin(timeSeconds * 2 + this.phase) * 0.12;
      this.rightArm.rotation.x = Math.cos(timeSeconds * 2 + this.phase) * 0.12;
    } else if (this.state === 'lookingAround') {
      this.fallback.rotation.y = Math.sin(timeSeconds * 0.7 + this.phase) * 0.22;
    } else this.fallback.rotation.y = 0;
    this.root.position.y = moving ? Math.abs(swing) * 0.025 : 0;
  }

  talk() {
    this.setState('talking', 4);
    return 'Salam! Aşgabat şäherine hoş geldiňiz.';
  }

  dispose() {
    this.modelLibrary?.dispose(this);
    this.fallback?.traverse((object) => object.geometry?.dispose?.());
    this.ownedMaterials?.forEach((material) => material.dispose());
    this.scene.remove(this.root);
  }
}
