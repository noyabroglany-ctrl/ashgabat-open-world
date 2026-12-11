import * as THREE from 'three';
import { createFacadeProfile } from './FacadeProfile.js';

function setUv2(geometry) {
  if (geometry.attributes.uv && !geometry.attributes.uv2) geometry.setAttribute('uv2', geometry.attributes.uv);
  return geometry;
}
function makeInstances(geometry, material, matrices, parent) {
  if (!matrices.length) return null;
  const mesh = new THREE.InstancedMesh(setUv2(geometry), material, matrices.length);
  matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function matrix(dummy, x, y, z, sx, sy, sz) {
  dummy.position.set(x, y, z);
  dummy.rotation.set(0, 0, 0);
  dummy.scale.set(sx, sy, sz);
  dummy.updateMatrix();
  return dummy.matrix.clone();
}

export function addBuildingDetails(group, record, materials) {
  const { width, depth, floors, type, style = 0 } = record;
  const profile = createFacadeProfile(record);
  const windows = [], lightWindows = [], balconyDecks = [], balconyRails = [];
  const frames = [], sills = [], floorBands = [], pilasters = [];
  const dummy = new THREE.Object3D();
  const spacing = type === 'office' ? 2.35 : 2.75;
  let windowIndex = 0;
  for (let floor = 1; floor < floors; floor++) {
    const y = floor * 3.15 + 0.25;
    for (let x = -width / 2 + 1.4; x < width / 2 - 0.8; x += spacing) {
      for (const side of [1, -1]) {
        dummy.position.set(x, y, side * (depth / 2 + 0.07));
        dummy.rotation.set(0, side < 0 ? Math.PI : 0, 0);
        dummy.updateMatrix();
        (windowIndex % 6 === 0 ? lightWindows : windows).push(dummy.matrix.clone());
        frames.push(matrix(dummy, x, y, side * (depth / 2 + 0.16), 1.48, 1.82, 0.12));
        sills.push(matrix(dummy, x, y - 0.86, side * (depth / 2 + 0.2), 1.58, 0.12, 0.2));
        windowIndex++;
      }
    }
    for (let z = -depth / 2 + 1.4; z < depth / 2 - 0.8; z += spacing) {
      for (const side of [1, -1]) {
        dummy.position.set(side * (width / 2 + 0.07), y, z);
        dummy.rotation.set(0, side > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
        dummy.updateMatrix();
        (windowIndex % 6 === 0 ? lightWindows : windows).push(dummy.matrix.clone());
        windowIndex++;
      }
    }
    if (['residential', 'office', 'house'].includes(type) && floor % 2 === 0) {
      const x = -width / 2 + 3.2;
      balconyDecks.push(matrix(dummy, x, floor * 3.15 - 0.18, depth / 2 + 0.5, 1.8, 0.14, 0.72));
      balconyRails.push(matrix(dummy, x, floor * 3.15 + 0.35, depth / 2 + 0.82, 1.8, 0.72, 0.08));
    }
    floorBands.push(matrix(dummy, 0, floor * 3.15, depth / 2 + 0.11, width + 0.25, 0.13, 0.18));
    for (const x of [-width / 2 + 0.35, width / 2 - 0.35]) {
      pilasters.push(matrix(dummy, x, floor * 1.575, depth / 2 + 0.1, 0.22, 3.0, 0.2));
    }
  }
  const windowGeo = new THREE.PlaneGeometry(type === 'office' ? 1.05 : 1.3, type === 'office' ? 1.75 : 1.55);
  makeInstances(windowGeo, materials.glass, windows, group);
  const lit = makeInstances(new THREE.PlaneGeometry(1.3, 1.55), materials.windowLight, lightWindows, group);
  makeInstances(new THREE.BoxGeometry(1, 1, 1), materials.polishedMarble, frames, group);
  makeInstances(new THREE.BoxGeometry(1, 1, 1), materials.metal, sills, group);
  makeInstances(new THREE.BoxGeometry(1, 1, 1), materials.metal, floorBands, group);
  makeInstances(new THREE.BoxGeometry(1, 1, 1), materials.marble, pilasters, group);
  makeInstances(new THREE.BoxGeometry(1, 1, 1), materials.metal, balconyDecks, group);
  makeInstances(new THREE.BoxGeometry(1, 1, 1), materials.polishedMarble, balconyRails, group);

  // Ground-floor storefront glazing and recessed entrance surround.
  const storefront = ['shop', 'mall', 'cafe'].includes(type);
  if (storefront) {
    const glass = new THREE.Mesh(setUv2(new THREE.PlaneGeometry(width * 0.72, 2.2)), materials.darkGlass);
    glass.position.set(0, 1.45, depth / 2 + 0.08);
    group.add(glass);
    const canopy = new THREE.Mesh(setUv2(new THREE.BoxGeometry(width * 0.82, 0.2, 1.15)), materials.metal);
    canopy.position.set(0, 3.05, depth / 2 + 0.55);
    group.add(canopy);
    const sign = new THREE.Mesh(setUv2(new THREE.BoxGeometry(width * 0.6, 0.38, 0.1)), materials.polishedMarble);
    sign.position.set(0, 2.72, depth / 2 + 0.14);
    group.add(sign);
  }
  const doorMaterial = storefront ? materials.darkGlass : materials.polishedMarble;
  const door = new THREE.Mesh(setUv2(new THREE.BoxGeometry(type === 'civic' ? 2.5 : 1.6, 2.45, 0.18)), doorMaterial);
  door.position.set(0, 1.25, depth / 2 + 0.16);
  group.add(door);

  if (type === 'civic') {
    const columns = [];
    for (let x = -width * 0.3; x <= width * 0.3; x += width * 0.3) {
      columns.push(matrix(dummy, x, 2.25, depth / 2 + 0.38, 1, 1, 1));
    }
    makeInstances(new THREE.CylinderGeometry(0.28, 0.34, 4.5, 10), materials.polishedMarble, columns, group);
  }
  return lit;
}
