import * as THREE from 'three';
export class VehicleCollision {
  constructor({ district = null, bounds = 242 } = {}) { this.district = district; this.bounds = bounds; this.lastNormal = new THREE.Vector3(); }
  resolve(vehicle, previousPosition) {
    const p = vehicle.root.position, radius = Math.max(.8, vehicle.spec.width * .52);
    const outside = Math.abs(p.x) > this.bounds || Math.abs(p.z) > this.bounds;
    const blocked = outside || Boolean(this.district?.collides(p, radius));
    if (!blocked) return { collided: false, normal: this.lastNormal.set(0, 0, 0) };
    const dx = p.x - previousPosition.x, dz = p.z - previousPosition.z;
    this.lastNormal.set(-dx, 0, -dz);
    if (this.lastNormal.lengthSq() < 1e-8) this.lastNormal.set(0, 0, 1);
    this.lastNormal.normalize();
    p.copy(previousPosition);
    vehicle.speed *= -0.12;
    vehicle.targetSpeed = 0;
    vehicle.controls.throttle = 0;
    return { collided: true, normal: this.lastNormal };
  }
  static separate(a, b) {
    if (!a?.root?.visible || !b?.root?.visible) return false;
    const dx = b.root.position.x - a.root.position.x, dz = b.root.position.z - a.root.position.z;
    const distance = Math.hypot(dx, dz), min = (a.spec.width + b.spec.width) * .46;
    if (distance >= min || distance < 1e-5) return false;
    const push = (min - distance) * .5, nx = dx / distance, nz = dz / distance;
    a.root.position.x -= nx * push; a.root.position.z -= nz * push;
    b.root.position.x += nx * push; b.root.position.z += nz * push;
    a.speed *= .18; b.speed *= .18;
    a.targetSpeed = Math.min(a.targetSpeed, Math.abs(a.speed));
    b.targetSpeed = Math.min(b.targetSpeed, Math.abs(b.speed));
    return true;
  }
}
