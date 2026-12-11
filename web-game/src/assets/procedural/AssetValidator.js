import * as THREE from 'three';
import { getTriangleCount } from './GeometryUtils.js';

export function validateAsset(root, options = {}) {
  const errors = [];
  if (!root?.isObject3D) return { valid: false, errors: ['Asset must be a THREE.Object3D'] };
  let meshes = 0, materials = new Set(), badNumbers = false;
  root.updateMatrixWorld(true);
  root.traverse(node => {
    if (node.isMesh) {
      meshes++;
      if (!node.geometry?.attributes?.position?.count) errors.push(node.name + ': missing position geometry');
      const list = Array.isArray(node.material) ? node.material : [node.material];
      for (const material of list) if (material) materials.add(material);
      const position = node.geometry?.attributes?.position;
      if (position) for (let i = 0; i < position.count; i++) {
        if (![position.getX(i), position.getY(i), position.getZ(i)].every(Number.isFinite)) badNumbers = true;
      }
    }
  });
  if (!meshes) errors.push('Asset contains no meshes');
  if (badNumbers) errors.push('Geometry contains NaN or Infinity coordinates');
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  if (![size.x, size.y, size.z].every(v => Number.isFinite(v) && v > 0)) errors.push('Asset dimensions must be finite and greater than zero');
  if (options.requireCentered && root.position.length() > 1e-6) errors.push('Root origin must be at world origin');
  const triangles = getTriangleCount(root);
  if (options.maxTriangles && triangles > options.maxTriangles) errors.push('Triangle budget exceeded: ' + triangles);
  return { valid: errors.length === 0, errors, meshCount: meshes, materialCount: materials.size, triangleCount: triangles,
    dimensions: { x: +size.x.toFixed(3), y: +size.y.toFixed(3), z: +size.z.toFixed(3) } };
}
