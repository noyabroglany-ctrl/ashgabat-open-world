import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PLAYER_FALLBACK_COLOR, PLAYER_MODEL_URL, PLAYER_TARGET_HEIGHT } from './CharacterAssets.js';
import { PlayerAnimationController } from './PlayerAnimationController.js';

export class PlayerModel {
  constructor(root, options = {}) {
    this.root = root;
    this.modelUrl = options.modelUrl ?? PLAYER_MODEL_URL;
    this.loader = new GLTFLoader();
    this.model = null;
    this.mixer = null;
    this.animations = [];
    this.animationController = null;
    this.loadError = null;
    this.fallback = this.createFallback();
    this.root.add(this.fallback);
    this.ready = this.load();
  }
  createFallback() {
    const group = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.43, 0.88, 4, 8),
      new THREE.MeshStandardMaterial({ color: PLAYER_FALLBACK_COLOR, roughness: 0.82 })
    );
    body.position.y = 1.0;
    group.add(body);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.29, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xc89b76, roughness: 0.9 })
    );
    head.position.y = 1.82;
    group.add(head);
    const shirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.3, 0.44),
      new THREE.MeshStandardMaterial({ color: 0xb99553, roughness: 0.8 })
    );
    shirt.position.set(0, 1.2, 0.02);
    group.add(shirt);
    return group;
  }
  async load() {
    try {
      const gltf = await this.loader.loadAsync(this.modelUrl);
      if (!gltf.scene) throw new Error('GLB faýlynda sahna tapylmady.');
      const model = gltf.scene;
      model.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(model);
      const height = bounds.max.y - bounds.min.y;
      if (!Number.isFinite(height) || height < 0.5) throw new Error('GLB modeliniň ölçegi nädogry.');
      const scale = PLAYER_TARGET_HEIGHT / height;
      model.scale.setScalar(scale);
      model.position.y -= bounds.min.y * scale;
      model.traverse((object) => {
        if (!object.isMesh) return;
        object.frustumCulled = true;
        object.castShadow = false;
        object.receiveShadow = false;
      });
      this.root.add(model);
      this.root.remove(this.fallback);
      this.model = model;
      this.animations = gltf.animations ?? [];
      this.mixer = new THREE.AnimationMixer(model);
      this.animationController = new PlayerAnimationController(this.mixer, this.animations);
      this.animationController.setState('idle');
      return true;
    } catch (error) {
      this.loadError = error;
      console.warn('[PlayerModel] GLB ýüklenmedi; placeholder ulanylýar.', error);
      return false;
    }
  }
  setAnimationState(state) { return this.animationController?.setState(state) ?? false; }
  hasAnimation(state) { return this.animationController?.hasState(state) ?? false; }
  update(deltaSeconds) { this.animationController?.update(deltaSeconds); }
  dispose() {
    this.animationController?.dispose();
    if (this.model) this.root.remove(this.model);
    this.root.remove(this.fallback);
  }
}
