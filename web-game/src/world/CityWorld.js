import * as THREE from 'three';
import { createBuildingMaterials } from './buildings/BuildingMaterials.js';
import { addBuildingDetails } from './buildings/BuildingDetails.js';
import { getBuildingVariant } from './buildings/BuildingVariants.js';
import { RoadManager } from './roads/RoadDetails.js';
import { LandmarkManager } from './landmarks/LandmarkManager.js';
import { VegetationManager } from './vegetation/VegetationManager.js';
export { DayNightController } from './lighting/CityLighting.js';
import { DayNightController } from './lighting/CityLighting.js';

function setUv2(geometry) {
  if (geometry.attributes.uv && !geometry.attributes.uv2) geometry.setAttribute('uv2', geometry.attributes.uv);
  return geometry;
}
function makeInstances(scene, geometry, material, matrices) {
  if (!matrices.length) return null;
  const mesh = new THREE.InstancedMesh(setUv2(geometry), material, matrices.length);
  matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}
function transform(dummy, x, y, z, sx, sy, sz) {
  dummy.position.set(x, y, z);
  dummy.rotation.set(0, 0, 0);
  dummy.scale.set(sx, sy, sz);
  dummy.updateMatrix();
  return dummy.matrix.clone();
}

export class BuildingManager {
  constructor(scene, materials) {
    this.scene = scene;
    this.materials = materials;
    this.colliders = [];
    this.lodItems = [];
    this.facadeDistance = 165;
    this.roofDistance = 215;
    this.lastLodCameraPosition = null;
    this.lodRefreshDistance = 2.5;
    this.windowLightMaterial = new THREE.MeshStandardMaterial({
      color: 0xffdca0, emissive: 0xffb95f, emissiveIntensity: 0,
      roughness: 0.28, metalness: 0.08
    });
    this.build();
  }
  build() {
    const bodyMatrices = { marble: [], warm: [], stone: [] };
    const trimMatrices = [], roofMatrices = [];
    const dummy = new THREE.Object3D();
    const records = [];
    let index = 0;
    const lots = [
      [-18, -18, 25, 23], [18, -18, 24, 22],
      [-18, 18, 22, 25], [18, 18, 25, 23]
    ];
    for (let bx = -150; bx <= 150; bx += 100) {
      for (let bz = -150; bz <= 150; bz += 100) {
        if (bx === 50 && bz === 50) continue;
        lots.forEach(([ox, oz, baseW, baseD], lotIndex) => {
          const variant = getBuildingVariant(index, lotIndex);
          const width = baseW + ((index + lotIndex) % 3) * 1.1;
          const depth = baseD + ((index * 2 + lotIndex) % 3) * 0.8;
          const height = variant.floors * 3.15;
          const x = bx + ox, z = bz + oz;
          const record = { x, z, width, depth, floors: variant.floors, height, type: variant.type, style: variant.style, entry: { x, z: z + depth / 2 + 2.5 } };
          records.push(record);
          bodyMatrices[variant.palette].push(transform(dummy, x, height / 2, z, width, height, depth));
          trimMatrices.push(transform(dummy, x, height + 0.24, z, width + 0.8, 0.48, depth + 0.8));
          if (variant.style % 2 === 0) {
            roofMatrices.push(transform(dummy, x, height + 0.78, z, width * 0.24, 0.35, depth * 0.24));
          }
          this.colliders.push({
            minX: x - width / 2 - 0.8, maxX: x + width / 2 + 0.8,
            minZ: z - depth / 2 - 0.8, maxZ: z + depth / 2 + 0.8
          });
          const detailGroup = new THREE.Group();
          detailGroup.position.set(x, 0, z);
          this.scene.add(detailGroup);
          const lit = addBuildingDetails(detailGroup, record, { ...this.materials, windowLight: this.windowLightMaterial });
          this.lodItems.push({ group: detailGroup, x, z, lit });
          index++;
        });
      }
    }
    // Outer residential plots retain their previous positions and street frontage.
    for (let x = -220; x <= 220; x += 32) {
      for (const z of [-224, 224]) {
        const floors = 1 + (Math.abs(x / 32) % 2);
        const width = 18, depth = 15, height = floors * 3.15;
        const record = { x, z, width, depth, floors, height, type: 'house', style: index };
        records.push(record);
        bodyMatrices.marble.push(transform(dummy, x, height / 2, z, width, height, depth));
        trimMatrices.push(transform(dummy, x, height + 0.24, z, width + 0.8, 0.48, depth + 0.8));
        this.colliders.push({
          minX: x - width / 2 - 0.8, maxX: x + width / 2 + 0.8,
          minZ: z - depth / 2 - 0.8, maxZ: z + depth / 2 + 0.8
        });
        const detailGroup = new THREE.Group();
        detailGroup.position.set(x, 0, z);
        this.scene.add(detailGroup);
        addBuildingDetails(detailGroup, record, { ...this.materials, windowLight: this.windowLightMaterial });
        this.lodItems.push({ group: detailGroup, x, z });
        index++;
      }
    }
    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    makeInstances(this.scene, unitBox, this.materials.marble, bodyMatrices.marble);
    makeInstances(this.scene, unitBox, this.materials.polishedMarble, bodyMatrices.warm);
    makeInstances(this.scene, unitBox, this.materials.stone, bodyMatrices.stone);
    this.roofBands = makeInstances(this.scene, unitBox, this.materials.metal, trimMatrices);
    this.roofCaps = makeInstances(this.scene, unitBox, this.materials.polishedMarble, roofMatrices);
    this.buildingRecords = records;
    this.buildingCount = records.length;
  }
  updateLOD(cameraPosition) {
    if (this.lastLodCameraPosition) {
      const dx = cameraPosition.x - this.lastLodCameraPosition.x;
      const dz = cameraPosition.z - this.lastLodCameraPosition.z;
      if (dx * dx + dz * dz < this.lodRefreshDistance * this.lodRefreshDistance) return;
    }
    this.lastLodCameraPosition = new THREE.Vector3(cameraPosition.x, cameraPosition.y, cameraPosition.z);
    for (const item of this.lodItems) {
      const distance = Math.hypot(cameraPosition.x - item.x, cameraPosition.z - item.z);
      item.group.visible = distance < this.facadeDistance;
    }
  }
  setQuality(level, settings) {
    this.quality = level;
    this.facadeDistance = settings.facadeDistance;
    this.roofDistance = settings.roofDistance;
    if (this.roofCaps) this.roofCaps.visible = level !== 'low';
    this.lastLodCameraPosition = null;
  }
}

export class EnvironmentManager {
  constructor(scene, materials, buildings) {
    this.scene = scene;
    this.vegetation = new VegetationManager(scene, materials);
    this.landmarks = new LandmarkManager(scene, materials);
    this.lamps = this.vegetation.lamps;
    this.bulbMaterial = this.vegetation.bulbMaterial;
    this.windowLightMaterial = buildings.windowLightMaterial;
  }
  setQuality(level) { this.vegetation.setQuality(level); }
}

export class DistrictManager {
  constructor(scene) {
    this.scene = scene;
    this.materials = createBuildingMaterials();
    this.roads = new RoadManager(scene, this.materials);
    this.buildings = new BuildingManager(scene, this.materials);
    this.environment = new EnvironmentManager(scene, this.materials, this.buildings);
    this.bounds = 250;
    this.quality = 'medium';
  }
  update(camera) { this.buildings.updateLOD(camera.position); }
  setQuality(level, settings) {
    this.quality = level;
    this.buildings.setQuality(level, settings);
    this.environment.setQuality(level);
  }
  collides(position, radius = 0.65) {
    return this.buildings.colliders.some(c =>
      position.x + radius > c.minX && position.x - radius < c.maxX &&
      position.z + radius > c.minZ && position.z - radius < c.maxZ
    );
  }
}
