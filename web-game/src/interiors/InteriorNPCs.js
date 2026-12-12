import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import { resolveAnimationClip } from '../player/AnimationClipMap.js';

const ROLE_COLORS = {
  shopkeeper: 0x477a9b,
  worker: 0x4c8062,
  customer: 0x8c674d,
  receptionist: 0x5d668c,
  staff: 0x527f86
};

function makeNPC(root, materials, x, z, role, index) {
  const group = new THREE.Group();
  group.name = 'interior-npc-' + role;
  group.position.set(x, 0, z);
  const shirt = [materials.fabric, materials.wood, materials.green, materials.npcDark][index % 4];
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.28, .62, 3, 6), shirt);
  body.position.y = 1.02;
  group.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 7), materials.npcSkin);
  head.position.y = 1.58;
  group.add(head);
  const arms = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(.075, .09, .62, 6), materials.npcDark);
    leg.position.set(side * .12, .36, 0);
    group.add(leg);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.065, .08, .56, 6), shirt);
    arm.position.set(side * .34, 1.05, 0);
    arm.rotation.z = side * -.16;
    group.add(arm);
    arms.push(arm);
  }
  const npcType = role === 'worker' ? 'restaurantWorker' : role === 'customer' ? 'pedestrian' : role === 'receptionist' ? 'officeWorker' : role === 'staff' ? 'securityStaff' : 'shopkeeper';
  const names = ['Mähri', 'Serdar', 'Gülnar', 'Myrat', 'Selbi', 'Döwlet'];
  const roleLabel = ({ shopkeeper: 'Dükançy', worker: 'Işgär', customer: 'Müşderi', receptionist: 'Kabul ediji', staff: 'Işgär' })[role] ?? 'Şäher ýaşaýjysy';
  const dailySchedule = role === 'customer' ? [{ start: 10, end: 20, state: 'shopping' }] : [{ start: 8, end: 23, state: 'working' }];
  group.userData = { role, npcId: 'interior-' + role + '-' + index, npcType, displayName: names[index % names.length], roleLabel, characterModel: '/assets/characters/player.glb', animationSet: 'ara3d-human-locomotion', movementSpeed: 0.8, currentState: 'idle', currentLocation: 'Binanyň içinde', dailySchedule, interactionProfile: { topics: ['greeting', 'directions', 'nearby', 'shops', 'transport', 'general'] }, dialogueSeed: index + role.length, phase: index * .9, arms, shirt, state: 'idle', model: null, mixer: null, actions: new Map() };
  root.add(group);
  return group;
}

export function createInteriorNPCs(root, type, materials) {
  const positions = {
    shop: [['shopkeeper', 0, 3.15]],
    restaurant: [['worker', 5, 3.35], ['customer', -3.8, -.7], ['customer', 3.5, -.7]],
    office: [['receptionist', 0, 4.05], ['staff', -3.7, -2.1], ['staff', 3.7, -2.1]],
    mall: [['shopkeeper', 0, 4.05], ['customer', -3.8, -2.8]],
    hotel: [['receptionist', 0, 4.05], ['staff', 4.5, -2.7]]
  };
  return (positions[type] ?? []).map(([role, x, z], i) => makeNPC(root, materials, x, z, role, i));
}

function disposePlaceholder(npc) {
  for (const child of [...npc.children]) {
    npc.remove(child);
    child.traverse?.(object => {
      if (object.geometry) object.geometry.dispose();
    });
  }
}

function applyRoleMaterial(model, role, quality) {
  const tint = ROLE_COLORS[role] ?? 0x647b89;
  model.traverse(object => {
    if (!object.isMesh || !object.material) return;
    const source = Array.isArray(object.material) ? object.material : [object.material];
    const cloned = source.map(material => {
      const copy = material.clone();
      if (copy.color) copy.color.multiply(new THREE.Color(tint));
      if ('roughness' in copy) copy.roughness = quality === 'low' ? .95 : .78;
      copy.needsUpdate = true;
      return copy;
    });
    object.material = Array.isArray(object.material) ? cloned : cloned[0];
    object.userData.sharedAssetGeometry = true;
    object.castShadow = false;
    object.receiveShadow = false;
    object.frustumCulled = true;
  });
}

export function upgradeInteriorNPCs(npcs, gltf, quality = 'medium') {
  if (!Array.isArray(npcs) || !gltf?.scene) return 0;
  let upgraded = 0;
  for (const npc of npcs) {
    const data = npc.userData;
    if (data.model) continue;
    const model = cloneSkeleton(gltf.scene);
    model.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(model);
    const height = bounds.max.y - bounds.min.y;
    if (!Number.isFinite(height) || height < .4) continue;
    const scale = 1.72 / height;
    model.scale.setScalar(scale);
    model.position.y -= bounds.min.y * scale;
    applyRoleMaterial(model, data.role, quality);
    disposePlaceholder(npc);
    npc.add(model);
    const mixer = new THREE.AnimationMixer(model);
    data.model = model;
    data.mixer = mixer;
    data.actions = new Map();
    data.clips = Array.isArray(gltf.animations) ? gltf.animations : [];
    data.state = null;
    setInteriorNPCState(npc, 'idle') || setInteriorNPCState(npc, 'walk');
    upgraded++;
  }
  return upgraded;
}

export function setInteriorNPCState(npc, state) {
  const data = npc?.userData;
  if (!data) return false;
  data.state = state;
  data.currentState = state;
  if (!data.mixer || !Array.isArray(data.clips)) return false;
  const clip = resolveAnimationClip(data.clips, state);
  if (!clip) return false;
  let action = data.actions.get(clip);
  if (!action) {
    action = data.mixer.clipAction(clip);
    data.actions.set(clip, action);
  }
  if (data.currentAction !== action) {
    data.currentAction?.fadeOut(.16);
    action.reset().fadeIn(.16).play();
    data.currentAction = action;
  }
  data.state = state;
  return true;
}

export function updateInteriorNPCs(npcs, deltaSeconds) {
  const dt = Math.max(0, Math.min(.05, Number(deltaSeconds) || 0));
  for (const npc of npcs ?? []) {
    const data = npc.userData;
    if (data.mixer) {
      data.mixer.update(dt);
      data.elapsed = (data.elapsed ?? 0) + dt;
      if (data.state === 'talk') npc.rotation.y = Math.sin(data.phase + data.elapsed * 1.4) * 0.08;
      else npc.rotation.y = 0;
      continue;
    }
    const t = data.phase + dt * 1.2;
    npc.rotation.y = Math.sin(t * .35) * .12;
    data.arms?.forEach((arm, i) => {
      arm.rotation.z = (i === 0 ? -1 : 1) * (.12 + Math.sin(t + i) * .045);
    });
  }
}

export function disposeInteriorNPCs(npcs) {
  for (const npc of npcs ?? []) {
    const data = npc.userData;
    data.mixer?.stopAllAction();
    data.model?.traverse(object => {
      if (!object.isMesh || !object.material) return;
      const mats = Array.isArray(object.material) ? object.material : [object.material];
      mats.forEach(material => material.dispose?.());
    });
    data.mixer = null;
    data.model = null;
    data.actions?.clear();
  }
}
