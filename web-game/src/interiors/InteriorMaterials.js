import * as THREE from 'three';
export function createInteriorMaterials(quality='medium'){
 const hi=quality==='high';
 return {
  floor:new THREE.MeshStandardMaterial({color:0xc9c1b1,roughness:.88}),
  wall:new THREE.MeshStandardMaterial({color:0xe9e4d8,roughness:.92}),
  ceiling:new THREE.MeshStandardMaterial({color:0xf4f1e9,roughness:.95}),
  wood:new THREE.MeshStandardMaterial({color:0x805a3e,roughness:.78}),
  darkWood:new THREE.MeshStandardMaterial({color:0x49372b,roughness:.8}),
  fabric:new THREE.MeshStandardMaterial({color:0x71858a,roughness:.96}),
  fabricLight:new THREE.MeshStandardMaterial({color:0xb8a58d,roughness:.95}),
  metal:new THREE.MeshStandardMaterial({color:0x929b9d,metalness:.62,roughness:.38}),
  glass:new THREE.MeshStandardMaterial({color:0x9fc8d8,roughness:.18,transparent:true,opacity:.58}),
  screen:new THREE.MeshStandardMaterial({color:0x17242d,emissive:0x18394a,emissiveIntensity:hi?.75:.28}),
  ceramic:new THREE.MeshStandardMaterial({color:0xe8e5dc,roughness:.32}),
  green:new THREE.MeshStandardMaterial({color:0x617c58,roughness:.9})
 };
}
