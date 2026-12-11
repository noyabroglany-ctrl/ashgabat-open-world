import * as THREE from 'three';

function prepare(geometry) {
  if (geometry.attributes.uv && !geometry.attributes.uv2) geometry.setAttribute('uv2', geometry.attributes.uv);
  return geometry;
}
function addMesh(parent, geometry, material, position, rotation = null) {
  const item = new THREE.Mesh(prepare(geometry), material);
  item.position.copy(position);
  if (rotation) item.rotation.copy(rotation);
  item.receiveShadow = true;
  parent.add(item);
  return item;
}
function instances(parent, geometry, material, transforms) {
  if (!transforms.length) return null;
  const mesh = new THREE.InstancedMesh(prepare(geometry), material, transforms.length);
  transforms.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  parent.add(mesh);
  return mesh;
}

export class RoadManager {
  constructor(scene, materials) {
    this.scene = scene;
    this.materials = materials;
    this.build();
  }
  build() {
    const { concrete, asphalt, roadPaint, stone, metal, darkGlass } = this.materials;
    const ground = addMesh(this.scene, new THREE.PlaneGeometry(500, 500), concrete, new THREE.Vector3(0, -0.17, 0), new THREE.Euler(-Math.PI / 2, 0, 0));
    ground.material = concrete;
    const dashMatrices = [], crossMatrices = [], curbMatrices = [];
    const dummy = new THREE.Object3D();
    for (let p = -200; p <= 200; p += 100) {
      addMesh(this.scene, new THREE.PlaneGeometry(15, 500), asphalt, new THREE.Vector3(p, -0.08, 0), new THREE.Euler(-Math.PI / 2, 0, 0));
      addMesh(this.scene, new THREE.PlaneGeometry(500, 15), asphalt, new THREE.Vector3(0, -0.075, p), new THREE.Euler(-Math.PI / 2, 0, 0));
      for (const side of [-1, 1]) {
        addMesh(this.scene, new THREE.PlaneGeometry(3.2, 500), concrete, new THREE.Vector3(p + side * 9.1, -0.045, 0), new THREE.Euler(-Math.PI / 2, 0, 0));
        addMesh(this.scene, new THREE.PlaneGeometry(500, 3.2), concrete, new THREE.Vector3(0, -0.04, p + side * 9.1), new THREE.Euler(-Math.PI / 2, 0, 0));
        dummy.position.set(p + side * 7.45, 0.02, 0); dummy.scale.set(0.35, 0.28, 500); dummy.updateMatrix(); curbMatrices.push(dummy.matrix.clone());
        dummy.position.set(0, 0.02, p + side * 7.45); dummy.scale.set(500, 0.28, 0.35); dummy.updateMatrix(); curbMatrices.push(dummy.matrix.clone());
      }
      for (let z = -240; z <= 240; z += 12) {
        dummy.position.set(p, 0.015, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); dashMatrices.push(dummy.matrix.clone());
        dummy.position.set(z, 0.018, p); dummy.rotation.y = Math.PI / 2; dummy.updateMatrix(); dashMatrices.push(dummy.matrix.clone());
      }
      for (let q = -200; q <= 200; q += 100) {
        for (let n = -5; n <= 5; n++) {
          dummy.position.set(p + n * 0.92, 0.035, q + 10.5); dummy.rotation.y = 0; dummy.updateMatrix(); crossMatrices.push(dummy.matrix.clone());
          dummy.position.set(q + 10.5, 0.035, p + n * 0.92); dummy.rotation.y = Math.PI / 2; dummy.updateMatrix(); crossMatrices.push(dummy.matrix.clone());
        }
      }
    }
    instances(this.scene, new THREE.BoxGeometry(0.18, 0.025, 4.5), roadPaint, dashMatrices);
    instances(this.scene, new THREE.BoxGeometry(0.72, 0.035, 5.2), roadPaint, crossMatrices);
    instances(this.scene, new THREE.BoxGeometry(1, 1, 1), stone, curbMatrices);

    // Bus shelters are deliberately set back from the carriageway.
    for (const [x, z, rotation] of [[-188, -24, 0], [112, 176, Math.PI / 2], [188, -124, 0]]) {
      const shelter = new THREE.Group();
      shelter.position.set(x, 0, z); shelter.rotation.y = rotation; this.scene.add(shelter);
      addMesh(shelter, new THREE.BoxGeometry(5.2, 0.16, 1.7), metal, new THREE.Vector3(0, 3.05, 0));
      for (const sx of [-2.35, 2.35]) {
        addMesh(shelter, new THREE.BoxGeometry(0.12, 3, 0.12), metal, new THREE.Vector3(sx, 1.5, 0));
        addMesh(shelter, new THREE.BoxGeometry(0.12, 2.2, 0.06), darkGlass, new THREE.Vector3(sx, 1.8, -0.72));
      }
      addMesh(shelter, new THREE.BoxGeometry(4.4, 0.12, 0.65), stone, new THREE.Vector3(0, 0.72, 0.45));
    }

    // Traffic signal poles and sign panels at selected intersections; no traffic logic is added.
    const poles = [], signs = [];
    for (const [x, z] of [[-200, -200], [-100, 100], [100, -100], [200, 200]]) {
      dummy.position.set(x + 10.8, 2.5, z + 10.8); dummy.scale.set(0.13, 5, 0.13); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); poles.push(dummy.matrix.clone());
      dummy.position.set(x + 10.8, 4.5, z + 10.8); dummy.scale.set(0.7, 0.9, 0.12); dummy.updateMatrix(); signs.push(dummy.matrix.clone());
    }
    instances(this.scene, new THREE.BoxGeometry(1, 1, 1), metal, poles);
    instances(this.scene, new THREE.BoxGeometry(1, 1, 1), darkGlass, signs);
  }
}
