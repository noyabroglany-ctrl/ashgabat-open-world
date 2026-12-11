import * as THREE from 'three';
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const angleDelta = (target, current) => Math.atan2(Math.sin(target - current), Math.cos(target - current));
export class PlayerController {
  constructor(root, district, playerModel) {
    this.root = root;
    this.district = district;
    this.playerModel = playerModel;
    this.jumpVelocity = 0;
    this.onGround = true;
    this.wasMoving = false;
    this.turnRequested = false;
    this.walkSpeed = 4.5;
    this.runSpeed = 8.2;
    this.gravity = 19;
    this.jumpSpeed = 7;
    this.turnSpeed = 10.5;\n    this.movementBounds = null;
  }
  jump() {
    if (!this.onGround) return false;
    this.jumpVelocity = this.jumpSpeed;
    this.onGround = false;
    this.playerModel.setAnimationState('jump');
    return true;
  }
  update(deltaSeconds, controls) {
    const dt = Math.min(deltaSeconds, 0.04);
    const yaw = controls.yaw ?? 0;
    const input = controls.input ?? { x: 0, y: 0 };
    const running = Boolean(controls.running);
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const move = new THREE.Vector3().addScaledVector(right, input.x).addScaledVector(forward, -input.y);
    const hasMovement = move.lengthSq() > 0.02;
    const wasAirborne = !this.onGround;
    if (hasMovement) {
      move.normalize();
      const desiredYaw = Math.atan2(move.x, move.z);
      const deltaYaw = angleDelta(desiredYaw, this.root.rotation.y);
      this.root.rotation.y += clamp(deltaYaw, -this.turnSpeed * dt, this.turnSpeed * dt);
      const step = move.multiplyScalar((running ? this.runSpeed : this.walkSpeed) * dt);
      const nextX = this.root.position.clone();
      nextX.x += step.x;
      if (!this.district.collides(nextX, 0.62)) this.root.position.x = nextX.x;
      const nextZ = this.root.position.clone();
      nextZ.z += step.z;
      if (!this.district.collides(nextZ, 0.62)) this.root.position.z = nextZ.z;
      if (Math.abs(deltaYaw) > 1.35 && !this.turnRequested) {
        this.turnRequested = this.playerModel.setAnimationState('turn');
      } else if (Math.abs(deltaYaw) < 0.2) {
        this.turnRequested = false;
      }
    }
    this.root.position.x = clamp(this.root.position.x, -244, 244);
    this.root.position.z = clamp(this.root.position.z, -244, 244);
    if (!this.onGround) {
      this.jumpVelocity -= this.gravity * dt;
      this.root.position.y += this.jumpVelocity * dt;
      if (this.root.position.y <= 0) {
        this.root.position.y = 0;
        this.jumpVelocity = 0;
        this.onGround = true;
      }
    }
    const landed = wasAirborne && this.onGround;
    if (landed) {
      if (!this.playerModel.setAnimationState('land')) {
        this.playerModel.setAnimationState(hasMovement ? (running ? 'run' : 'walk') : 'idle');
      }
    } else if (!this.onGround) {
      if (this.jumpVelocity < -0.2) {
        this.playerModel.setAnimationState('fall');
      } else {
        this.playerModel.setAnimationState('jump');
      }
    } else if (hasMovement) {
      const state = running ? 'run' : 'walk';
      if (!this.turnRequested || !this.playerModel.hasAnimation('turn')) this.playerModel.setAnimationState(state);
    } else if (this.wasMoving) {
      if (!this.playerModel.setAnimationState('stop')) this.playerModel.setAnimationState('idle');
    } else {
      this.playerModel.setAnimationState('idle');
    }
    this.wasMoving = hasMovement;
    this.playerModel.update(dt);
  }
}
