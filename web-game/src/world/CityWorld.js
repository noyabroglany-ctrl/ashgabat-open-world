import * as THREE from 'three';

const material = (color, roughness = 0.88, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

const mats = {
  marble: material(0xe9e5dc),
  warm: material(0xf5f0e6),
  stone: material(0xc9c3b7),
  gold: material(0xb99a62, 0.48, 0.25),
  glass: material(0x7897a5, 0.3, 0.12),
  darkGlass: material(0x314b58, 0.25, 0.18),
  asphalt: material(0x30373b),
  sidewalk: material(0xbdb8ad),
  line: material(0xe9e4d8),
  grass: material(0x687e55),
  soil: material(0x8b7659),
  trunk: material(0x71523a),
  leaf: material(0x55784e),
  red: material(0xa94b3d),
  blue: material(0x567c8a),
  lamp: material(0x303b3d, 0.55, 0.3),
  flowerA: material(0xc96f77),
  flowerB: material(0xe6c16c),
};
mats.glass.side = THREE.DoubleSide;

function mesh(geometry, mat, parent, x = 0, y = 0, z = 0) {
  const item = new THREE.Mesh(geometry, mat);
  item.position.set(x, y, z);
  item.castShadow = false;
  item.receiveShadow = true;
  parent.add(item);
  return item;
}

function box(parent, w, h, d, mat, x, y, z) {
  return mesh(new THREE.BoxGeometry(w, h, d), mat, parent, x, y, z);
}

export class RoadManager {
  constructor(scene) {
    this.scene = scene;
    this.build();
  }
  build() {
    const ground = mesh(new THREE.PlaneGeometry(500, 500), material(0xc5c0b5), this.scene, 0, -0.16, 0);
    ground.rotation.x = -Math.PI / 2;

    // Five north-south and five east-west avenues, with sidewalks and lane markings.
    this.dashCount = 0; this.crossCount = 0;
    const roadMat = mats.asphalt;
    for (let p = -200; p <= 200; p += 100) {
      const vertical = mesh(new THREE.PlaneGeometry(15, 500), roadMat, this.scene, p, -0.08, 0);
      vertical.rotation.x = -Math.PI / 2;
      const horizontal = mesh(new THREE.PlaneGeometry(500, 15), roadMat, this.scene, 0, -0.075, p);
      horizontal.rotation.x = -Math.PI / 2;
      for (const side of [-1, 1]) {
        const vx = mesh(new THREE.PlaneGeometry(3.2, 500), mats.sidewalk, this.scene, p + side * 9.1, -0.045, 0);
        vx.rotation.x = -Math.PI / 2;
        const hz = mesh(new THREE.PlaneGeometry(500, 3.2), mats.sidewalk, this.scene, 0, -0.04, p + side * 9.1);
        hz.rotation.x = -Math.PI / 2;
      }
      // Instanced lane markings: hundreds of marks in two draw calls.
      if (!this.dashes) {
        this.dashes = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.025, 4.5), mats.line, 420);
        this.crosswalks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.72, 0.035, 5.2), mats.line, 1100);
      }
      const dummy = new THREE.Object3D();
      for (let z = -240; z <= 240; z += 12) {
        dummy.position.set(p, 0.015, z); dummy.updateMatrix(); this.dashes.setMatrixAt(this.dashCount++, dummy.matrix);
        dummy.position.set(z, 0.018, p); dummy.rotation.y = Math.PI / 2; dummy.updateMatrix(); this.dashes.setMatrixAt(this.dashCount++, dummy.matrix); dummy.rotation.y = 0;
      }
      // Four compact zebra-crossing groups at each junction.
      for (let q = -200; q <= 200; q += 100) {
        for (let n = -5; n <= 5; n++) {
          dummy.position.set(p + n * 0.92, 0.035, q + 10.5); dummy.updateMatrix(); this.crosswalks.setMatrixAt(this.crossCount++, dummy.matrix);
          dummy.position.set(q + 10.5, 0.035, p + n * 0.92); dummy.rotation.y = Math.PI / 2; dummy.updateMatrix(); this.crosswalks.setMatrixAt(this.crossCount++, dummy.matrix); dummy.rotation.y = 0;
        }
      }
    }
    this.dashes.count = this.dashCount; this.dashes.instanceMatrix.needsUpdate = true;
    this.crosswalks.count = this.crossCount; this.crosswalks.instanceMatrix.needsUpdate = true;
    this.scene.add(this.dashes, this.crosswalks);
    // Curbs, bus stops and road signs at selected corners.
    for (let p = -200; p <= 200; p += 100) {
      for (let side of [-1, 1]) {
        box(this.scene, 0.35, 0.28, 500, mats.stone, p + side * 7.45, 0.02, 0);
        box(this.scene, 500, 0.28, 0.35, mats.stone, 0, 0.02, p + side * 7.45);
      }
    }
  }
}

export class BuildingManager {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.lodItems = [];
    this.windowInstances = null;
    this.build();
  }
  addBuilding(x, z, w, d, floors, style, type) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    this.scene.add(group);
    const height = floors * 3.15;
    const bodyMat = style % 3 === 0 ? mats.warm : style % 3 === 1 ? mats.marble : mats.stone;
    box(group, w, height, d, bodyMat, 0, height / 2, 0);
    box(group, w + 0.8, 0.48, d + 0.8, mats.gold, 0, height + 0.24, 0);
    box(group, w * 0.84, 0.34, d * 0.84, mats.warm, 0, height + 0.62, 0);
    // Entrance canopy, double doors and a readable storefront band for commercial buildings.
    if (type === 'shop' || type === 'cafe' || type === 'mall') {
      box(group, w * 0.72, 0.35, 2.2, mats.gold, 0, 3.4, d / 2 + 0.6);
      box(group, w * 0.64, 1.45, 0.12, mats.darkGlass, 0, 1.65, d / 2 + 0.08);
      box(group, 1.3, 2.2, 0.18, mats.warm, 0, 1.1, d / 2 + 0.2);
    } else {
      box(group, 2.2, 2.8, 0.18, mats.darkGlass, 0, 1.4, d / 2 + 0.1);
      // Classical front columns on selected civic buildings.
      if (type === 'civic') {
        for (let cx = -w * 0.34; cx <= w * 0.34; cx += w * 0.34) {
          mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.5, 10), mats.warm, group, cx, 2.25, d / 2 + 0.32);
          mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.24, 10), mats.gold, group, cx, 4.55, d / 2 + 0.32);
        }
      }
    }
    // Repeated windows are instanced to keep draw calls low.
    const windows = [];
    const dummy = new THREE.Object3D();
    for (let floor = 1; floor < floors; floor++) {
      for (let wx = -w / 2 + 1.5; wx < w / 2 - 0.8; wx += 2.7) {
        dummy.position.set(wx, floor * 3.15 + 0.3, d / 2 + 0.065);
        dummy.updateMatrix(); windows.push(dummy.matrix.clone());
        dummy.position.z = -d / 2 - 0.065; dummy.updateMatrix(); windows.push(dummy.matrix.clone());
      }
      for (let wz = -d / 2 + 1.5; wz < d / 2 - 0.8; wz += 2.7) {
        dummy.position.set(w / 2 + 0.065, floor * 3.15 + 0.3, wz);
        dummy.rotation.y = Math.PI / 2; dummy.updateMatrix(); windows.push(dummy.matrix.clone());
        dummy.position.x = -w / 2 - 0.065; dummy.updateMatrix(); windows.push(dummy.matrix.clone());
        dummy.rotation.y = 0;
      }
    }
    const facade = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.25, 1.65), mats.glass, windows.length);
    windows.forEach((matrix, i) => facade.setMatrixAt(i, matrix));
    facade.instanceMatrix.needsUpdate = true;
    // The windows are in world-local coordinates via a child group.
    group.add(facade);
    const roof = new THREE.Group();
    roof.position.y = height;
    group.add(roof);
    if (style % 2 === 0) {
      box(roof, w * 0.34, 1.4, d * 0.34, mats.gold, 0, 0.7, 0);
      box(roof, w * 0.24, 0.35, d * 0.24, mats.warm, 0, 1.55, 0);
    }
    this.colliders.push({ minX: x - w / 2 - 0.8, maxX: x + w / 2 + 0.8, minZ: z - d / 2 - 0.8, maxZ: z + d / 2 + 0.8 });
    this.lodItems.push({ group, facade, roof, x, z });
  }
  build() {
    let index = 0;
    // The block centers are 50m away from the avenues. Leave the southeast block for a park.
    for (let bx = -150; bx <= 150; bx += 100) {
      for (let bz = -150; bz <= 150; bz += 100) {
        if (bx === 50 && bz === 50) continue;
        const lots = [
          [-18, -18, 25, 23], [18, -18, 24, 22],
          [-18, 18, 22, 25], [18, 18, 25, 23],
        ];
        lots.forEach(([ox, oz, w, d], j) => {
          const type = index % 11 === 0 ? 'civic' : index % 9 === 0 ? 'mall' : index % 5 === 0 ? 'cafe' : index % 3 === 0 ? 'shop' : 'residential';
          const floors = type === 'civic' ? 4 : type === 'mall' ? 3 : type === 'shop' || type === 'cafe' ? 2 : 5 + ((index + j) % 5);
          this.addBuilding(bx + ox, bz + oz, w, d, floors, index + j, type);
          index++;
        });
      }
    }
    // Low-rise private homes on the outer blocks.
    for (let x = -220; x <= 220; x += 32) {
      for (let z of [-224, 224]) {
        this.addBuilding(x, z, 18, 15, 1 + (Math.abs(x / 32) % 2), index++, 'house');
      }
    }
  }
  updateLOD(cameraPosition) {
    for (const item of this.lodItems) {
      const distance = Math.hypot(cameraPosition.x - item.x, cameraPosition.z - item.z);
      item.facade.visible = distance < 210;
      item.roof.visible = distance < 260;
    }
  }
}

export class EnvironmentManager {
  constructor(scene) {
    this.scene = scene;
    this.lamps = [];
    this.buildPark();
    this.buildTreesAndStreetFurniture();
  }
  buildPark() {
    const park = new THREE.Group();
    park.position.set(50, 0, 50);
    this.scene.add(park);
    const lawn = mesh(new THREE.PlaneGeometry(68, 68), mats.grass, park, 0, -0.01, 0);
    lawn.rotation.x = -Math.PI / 2;
    for (let i = -2; i <= 2; i++) {
      const path = mesh(new THREE.PlaneGeometry(3.2, 68), mats.sidewalk, park, i * 13, 0.02, 0);
      path.rotation.x = -Math.PI / 2;
      const cross = mesh(new THREE.PlaneGeometry(68, 3.2), mats.sidewalk, park, 0, 0.025, i * 13);
      cross.rotation.x = -Math.PI / 2;
    }
    // Fountain basin and water.
    mesh(new THREE.CylinderGeometry(8, 8.4, 0.8, 32), mats.stone, park, 0, 0.4, 0);
    const water = material(0x5d9da8, 0.2, 0.35);
    mesh(new THREE.CylinderGeometry(7.1, 7.1, 0.12, 32), water, park, 0, 0.86, 0);
    mesh(new THREE.CylinderGeometry(0.7, 1.1, 3.2, 12), mats.gold, park, 0, 2.3, 0);
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * Math.PI * 2;
      const x = Math.cos(a) * 26, z = Math.sin(a) * 26;
      mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.5, 6), mats.trunk, park, x, 0.75, z);
      mesh(new THREE.SphereGeometry(1.55, 7, 6), mats.leaf, park, x, 2.1, z).scale.y = 1.15;
      box(park, 2.8, 0.22, 0.65, mats.gold, x + 2, 0.7, z + 2);
    }
    for (let i = 0; i < 32; i++) {
      const a = i * Math.PI * 2 / 32, x = Math.cos(a) * 17, z = Math.sin(a) * 17;
      mesh(new THREE.SphereGeometry(0.32, 6, 5), i % 2 ? mats.flowerA : mats.flowerB, park, x, 0.38, z);
    }
  }
  buildTreesAndStreetFurniture() {
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.24, 2.2, 6);
    const crownGeo = new THREE.SphereGeometry(1.45, 7, 6);
    const trunks = new THREE.InstancedMesh(trunkGeo, mats.trunk, 180);
    const crowns = new THREE.InstancedMesh(crownGeo, mats.leaf, 180);
    const dummy = new THREE.Object3D();
    let n = 0;
    for (let p = -200; p <= 200; p += 50) {
      for (let q = -225; q <= 225; q += 25) {
        for (const side of [-1, 1]) {
          if (n >= 180) break;
          const x = p + side * 12, z = q;
          dummy.position.set(x, 1.1, z); dummy.updateMatrix(); trunks.setMatrixAt(n, dummy.matrix);
          dummy.position.set(x, 3, z); dummy.scale.set(1, 1.1, 1); dummy.updateMatrix(); crowns.setMatrixAt(n, dummy.matrix);
          n++;
        }
      }
    }
    trunks.count = n; crowns.count = n;
    this.scene.add(trunks, crowns);
    // Benches and lamps beside main avenues.
    for (let p = -200; p <= 200; p += 100) {
      for (let q = -220; q <= 220; q += 40) {
        for (const side of [-1, 1]) {
          const x = p + side * 12, z = q;
          box(this.scene, 2.2, 0.35, 0.65, mats.gold, x, 0.62, z);
          const pole = mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.8, 7), mats.lamp, this.scene, x + side * 2.3, 2.9, z);
          box(this.scene, 0.85, 0.16, 0.25, mats.gold, x + side * 2.3, 5.75, z);
          const glowMat = new THREE.MeshStandardMaterial({ color: 0xffdfa5, emissive: 0xffc66e, emissiveIntensity: 0 });
          const glow = mesh(new THREE.SphereGeometry(0.22, 6, 5), glowMat, this.scene, x + side * 2.3, 5.55, z);
          // Only a small subset uses real point lights; emissive bulbs carry the rest.
          const bulb = this.lamps.length % 10 === 0 ? new THREE.PointLight(0xffdca0, 0, 18, 2) : null;
          if (bulb) { bulb.position.copy(glow.position); this.scene.add(bulb); }
          this.lamps.push({ light: bulb, glow: glowMat });
        }
      }
    }
  }
}

export class DayNightController {
  constructor(scene, sun, hemi, environment, onTime) {
    this.scene = scene; this.sun = sun; this.hemi = hemi; this.environment = environment;
    this.time = 10.5; this.speed = 0.025; this.paused = false; this.onTime = onTime;
    this.update(0);
  }
  update(dt) {
    if (!this.paused) this.time = (this.time + dt * this.speed) % 24;
    const angle = (this.time / 24) * Math.PI * 2 - Math.PI / 2;
    const elevation = Math.sin(angle);
    const daylight = THREE.MathUtils.smoothstep(elevation, -0.18, 0.28);
    const dusk = 1 - Math.min(1, Math.abs(this.time - 18) / 2.3);
    this.sun.position.set(Math.cos(angle) * 120, Math.max(-8, elevation * 150), Math.sin(angle) * 90);
    this.sun.intensity = 0.12 + daylight * 2.0;
    this.hemi.intensity = 0.25 + daylight * 1.35;
    const sky = new THREE.Color(0x111b31).lerp(new THREE.Color(0x9fc5df), daylight);
    sky.lerp(new THREE.Color(0xe9a16e), Math.max(0, dusk) * 0.36);
    this.scene.background.copy(sky);
    this.scene.fog.color.copy(sky);
    for (const lamp of this.environment.lamps) {
      const night = daylight < 0.25;
      if (lamp.light) lamp.light.intensity = night ? 1.0 : 0;
      lamp.glow.emissiveIntensity = night ? 1.8 : 0;
    }
    if (this.onTime) this.onTime(this.time, daylight);
  }
  setTime(value) { this.time = ((value % 24) + 24) % 24; this.update(0); }
  setSpeed(value) { this.speed = value; }
}

export class DistrictManager {
  constructor(scene) {
    this.scene = scene;
    this.roads = new RoadManager(scene);
    this.buildings = new BuildingManager(scene);
    this.environment = new EnvironmentManager(scene);
    this.bounds = 250;
  }
  update(camera) { this.buildings.updateLOD(camera.position); }
  collides(position, radius = 0.65) {
    return this.buildings.colliders.some(c =>
      position.x + radius > c.minX && position.x - radius < c.maxX &&
      position.z + radius > c.minZ && position.z - radius < c.maxZ
    );
  }
}
