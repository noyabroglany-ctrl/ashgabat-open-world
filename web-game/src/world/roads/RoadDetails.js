import * as THREE from 'three';
import { createRoadNetworkLayout } from './RoadNetwork.js';

function prepare(geometry) {
  if (geometry.attributes.uv && !geometry.attributes.uv2) geometry.setAttribute('uv2', geometry.attributes.uv);
  return geometry;
}
function addPlane(parent, width, depth, material, x, z, y = -0.04) {
  const mesh = new THREE.Mesh(prepare(new THREE.PlaneGeometry(width, depth)), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function addInstances(parent, geometry, material, matrices) {
  if (!matrices.length) return null;
  const mesh = new THREE.InstancedMesh(prepare(geometry), material, matrices.length);
  matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function makeMatrix(dummy, x, y, z, sx, sy, sz, rotationY = 0) {
  dummy.position.set(x, y, z);
  dummy.rotation.set(0, rotationY, 0);
  dummy.scale.set(sx, sy, sz);
  dummy.updateMatrix();
  return dummy.matrix.clone();
}

export class RoadManager {
  constructor(scene, materials) {
    this.scene = scene;
    this.materials = materials;
    this.layout = createRoadNetworkLayout();
    this.build();
  }

  build() {
    const { concrete, asphalt, roadPaint, stone, metal, darkGlass } = this.materials;
    const layout = this.layout;
    addPlane(this.scene, 500, 500, concrete, 0, 0, -0.18);

    // Continuous asphalt corridors intersect as a single connected grid; no tiled gaps.
    for (const center of layout.centers) {
      addPlane(this.scene, layout.roadWidth, 500, asphalt, center, 0, -0.075);
      addPlane(this.scene, 500, layout.roadWidth, asphalt, 0, center, -0.073);
    }

    // Sidewalk runs stop at junction envelopes; corner pads close the four quadrants.
    for (const segment of layout.sidewalks) {
      const length = segment.end - segment.start;
      if (segment.axis === 'z') {
        addPlane(this.scene, layout.sidewalkWidth, length, concrete,
          segment.x, (segment.start + segment.end) / 2, -0.038);
      } else {
        addPlane(this.scene, length, layout.sidewalkWidth, concrete,
          (segment.start + segment.end) / 2, segment.z, -0.036);
      }
    }
    for (const corner of layout.corners) {
      addPlane(this.scene, layout.sidewalkWidth, layout.sidewalkWidth, concrete,
        corner.x, corner.z, -0.034);
    }

    const dummy = new THREE.Object3D();
    const curbMatrices = [];
    const dashMatrices = [];
    const crosswalkMatrices = [];
    const stopMatrices = [];

    // Outer and carriageway-facing curb edges on straight sidewalk sections.
    for (const segment of layout.sidewalks) {
      const length = segment.end - segment.start;
      if (segment.axis === 'z') {
        for (const edge of [-1, 1]) {
          const x = segment.x + edge * layout.sidewalkWidth / 2;
          curbMatrices.push(makeMatrix(dummy, x, 0.015, (segment.start + segment.end) / 2,
            0.22, 0.22, length));
        }
      } else {
        for (const edge of [-1, 1]) {
          const z = segment.z + edge * layout.sidewalkWidth / 2;
          curbMatrices.push(makeMatrix(dummy, (segment.start + segment.end) / 2, 0.015, z,
            length, 0.22, 0.22));
        }
      }
    }
    addInstances(this.scene, new THREE.BoxGeometry(1, 1, 1), stone, curbMatrices);

    // Broken white lane dividers terminate before each intersection.
    for (const dash of layout.centerDashes) {
      if (dash.axis === 'z') {
        dashMatrices.push(makeMatrix(dummy, dash.center, 0.012, dash.along, 0.13, 0.018, 4.8));
      } else {
        dashMatrices.push(makeMatrix(dummy, dash.along, 0.012, dash.center, 4.8, 0.018, 0.13));
      }
    }
    addInstances(this.scene, new THREE.BoxGeometry(1, 1, 1), roadPaint, dashMatrices);

    // Zebra crossings and stop bars are aligned with the four approaches of each junction.
    for (const crossing of layout.crosswalks) {
      for (let stripe = -6; stripe <= 6; stripe++) {
        if (crossing.axis === 'x') {
          crosswalkMatrices.push(makeMatrix(dummy,
            crossing.center + stripe * 1.05, 0.025,
            crossing.crossing + crossing.offset, 0.66, 0.035, 1.8));
        } else {
          crosswalkMatrices.push(makeMatrix(dummy,
            crossing.crossing + crossing.offset, 0.025,
            crossing.center + stripe * 1.05, 1.8, 0.035, 0.66));
        }
      }
    }
    for (const line of layout.stopLines) {
      if (line.axis === 'x') {
        stopMatrices.push(makeMatrix(dummy, line.center, 0.022,
          line.crossing + line.offset, 12.5, 0.025, 0.22));
      } else {
        stopMatrices.push(makeMatrix(dummy, line.crossing + line.offset, 0.022,
          line.center, 0.22, 0.025, 12.5));
      }
    }
    addInstances(this.scene, new THREE.BoxGeometry(1, 1, 1), roadPaint, crosswalkMatrices);
    addInstances(this.scene, new THREE.BoxGeometry(1, 1, 1), roadPaint, stopMatrices);

    // Shelters remain outside the carriageway and preserve the existing city layout.
    for (const [x, z, rotation] of [[-188, -24, 0], [112, 176, Math.PI / 2], [188, -124, 0]]) {
      const shelter = new THREE.Group();
      shelter.position.set(x, 0, z);
      shelter.rotation.y = rotation;
      this.scene.add(shelter);
      const roof = new THREE.Mesh(prepare(new THREE.BoxGeometry(5.2, 0.16, 1.7)), metal);
      roof.position.set(0, 3.05, 0);
      shelter.add(roof);
      for (const sx of [-2.35, 2.35]) {
        const post = new THREE.Mesh(prepare(new THREE.BoxGeometry(0.12, 3, 0.12)), metal);
        post.position.set(sx, 1.5, 0);
        shelter.add(post);
        const glass = new THREE.Mesh(prepare(new THREE.BoxGeometry(0.12, 2.2, 0.06)), darkGlass);
        glass.position.set(sx, 1.8, -0.72);
        shelter.add(glass);
      }
      const bench = new THREE.Mesh(prepare(new THREE.BoxGeometry(4.4, 0.12, 0.65)), stone);
      bench.position.set(0, 0.72, 0.45);
      shelter.add(bench);
    }

    // Signal posts are decorative only; existing traffic signal logic remains authoritative.
    const poleMatrices = [];
    for (const [x, z] of [[-200, -200], [-100, 100], [100, -100], [200, 200]]) {
      poleMatrices.push(makeMatrix(dummy, x + 10.8, 2.5, z + 10.8, 0.13, 5, 0.13));
    }
    addInstances(this.scene, new THREE.BoxGeometry(1, 1, 1), metal, poleMatrices);
  }
}
