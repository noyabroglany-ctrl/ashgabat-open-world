import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import { PLAYER_MODEL_URL, PLAYER_TARGET_HEIGHT } from '../player/CharacterAssets.js';
import { resolveAnimationClip } from '../player/AnimationClipMap.js';

const ROLE_TINTS = {
  pedestrian: 0xffffff, officeWorker: 0xd9e2e8, shopkeeper: 0xdce9d9,
  restaurantWorker: 0xf1dfc4, student: 0xd8e4f5, tourist: 0xf5e1d1,
  busPassenger: 0xe5e2d8, parkVisitor: 0xe4ead9,
  securityStaff: 0xcbd7e4, deliveryWorker: 0xe6d8bd
};

export class NPCModelLibrary {
  constructor(url = PLAYER_MODEL_URL) {
    this.url = url;
    this.loader = new GLTFLoader();
    this.promise = null;
    this.template = null;
    this.failed = false;
  }

  load() {
    if (!this.promise) {
      this.promise = this.loader.loadAsync(this.url).then((gltf) => {
        if (!gltf?.scene) throw new Error('NPC GLB modelinde sahna ýok.');
        this.template = gltf;
        return gltf;
      }).catch((error) => {
        this.failed = true;
        this.promise = null;
        throw error;
      });
    }
    return this.promise;
  }

  attach(npc) {
    if (!this.template?.scene || npc.model) return false;
    const model = cloneSkeleton(this.template.scene);
    model.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(model);
    const height = bounds.max.y - bounds.min.y;
    if (!Number.isFinite(height) || height < 0.5) return false;
    const scale = PLAYER_TARGET_HEIGHT / height;
    const stature = 0.96 + (npc.index % 5) * 0.02;
    const build = 0.92 + ((npc.index * 3) % 7) * 0.025;
    model.scale.set(scale * build, scale * stature, scale * (1.02 - build * 0.08));
    model.position.y -= bounds.min.y * scale * stature;
    const tint = new THREE.Color(ROLE_TINTS[npc.npcType] ?? 0xffffff);
    model.traverse((object) => {
      if (!object.isMesh) return;
      object.castShadow = false;
      object.receiveShadow = false;
      object.frustumCulled = true;
      const source = Array.isArray(object.material) ? object.material : [object.material];
      const materials = source.map((material) => {
        const copy = material.clone();
        if (copy.color) copy.color.multiply(tint);
        return copy;
      });
      object.material = Array.isArray(object.material) ? materials : materials[0];
    });
    npc.fallback.visible = false;
    npc.root.add(model);
    npc.model = model;
    npc.mixer = new THREE.AnimationMixer(model);
    npc.clips = this.template.animations ?? [];
    npc.actions = new Map();
    npc.currentAction = null;
    npc.setAnimationState(npc.state);
    return true;
  }

  setState(npc, state) {
    if (!npc?.mixer || !Array.isArray(npc.clips)) return false;
    const alias = ({ walking: 'walk', running: 'run', lookingAround: 'idle', standing: 'idle',
      waiting: 'idle', sitting: 'idle', talking: 'idle', working: 'idle',
      shopping: 'walk', enteringBuilding: 'walk', exitingBuilding: 'walk',
      boardingBus: 'walk', leavingBus: 'walk', goingHome: 'walk' })[state] ?? state;
    const clip = resolveAnimationClip(npc.clips, alias);
    if (!clip) return false;
    let action = npc.actions.get(clip);
    if (!action) {
      action = npc.mixer.clipAction(clip);
      npc.actions.set(clip, action);
    }
    if (npc.currentAction !== action) {
      npc.currentAction?.fadeOut(0.22);
      action.reset().fadeIn(0.22).play();
      npc.currentAction = action;
    }
    return true;
  }

  update(npc, dt) { if (npc.model?.visible) npc.mixer?.update(Math.max(0, Math.min(0.05, dt))); }

  dispose(npc) {
    npc.mixer?.stopAllAction();
    npc.model?.traverse((object) => {
      if (!object.isMesh) return;
      const mats = Array.isArray(object.material) ? object.material : [object.material];
      mats.forEach((material) => material.dispose?.());
    });
    npc.model?.removeFromParent();
    npc.mixer = null; npc.model = null; npc.actions?.clear();
  }
}
