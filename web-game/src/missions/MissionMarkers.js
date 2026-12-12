import * as THREE from 'three';
export class MissionMarkers {
  constructor(scene) { this.scene = scene; this.items = new Map(); this.geometry = new THREE.TorusGeometry(1.15, .12, 6, 24); this.material = new THREE.MeshStandardMaterial({ color: 0x79d7ff, emissive: 0x17445a, roughness: .35 }); }
  set(id, position, visible = true) {
    if (!this.items.has(id)) { const mesh = new THREE.Mesh(this.geometry, this.material); mesh.rotation.x = -Math.PI / 2; mesh.position.y = .18; this.scene.add(mesh); this.items.set(id, mesh); }
    const mesh = this.items.get(id); mesh.position.set(position.x, .18, position.z); mesh.visible = visible; return mesh;
  }
  remove(id) { const mesh = this.items.get(id); if (!mesh) return false; this.scene.remove(mesh); this.items.delete(id); return true; }
  clear() { for (const id of this.items.keys()) this.remove(id); }
  update(time = 0) { for (const mesh of this.items.values()) if (mesh.visible) mesh.rotation.z = Math.sin(time * 1.5) * .08; }
  dispose() { this.clear(); this.geometry.dispose(); this.material.dispose(); }
}
