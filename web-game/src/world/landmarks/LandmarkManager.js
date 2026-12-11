import * as THREE from 'three';
function add(parent, geometry, material, x, y, z, sx = 1, sy = 1, sz = 1) {
  if (geometry.attributes.uv && !geometry.attributes.uv2) geometry.setAttribute('uv2', geometry.attributes.uv);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz);
  mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
export class LandmarkManager {
  constructor(scene, materials) { this.scene = scene; this.materials = materials; this.build(); }
  build() {
    const { marble, polishedMarble, metal, stone } = this.materials;
    const park = new THREE.Group(); park.position.set(50, 0, 50); this.scene.add(park);
    const tower = new THREE.Group(); tower.position.set(23, 0, -22); park.add(tower);
    add(tower, new THREE.BoxGeometry(12,.7,12), stone, 0,.35,0);
    add(tower, new THREE.BoxGeometry(9,1.2,9), polishedMarble, 0,1.1,0);
    add(tower, new THREE.CylinderGeometry(2.8,3.6,12,12), marble, 0,7.7,0);
    add(tower, new THREE.CylinderGeometry(3.5,3.5,.55,12), metal, 0,13.8,0);
    add(tower, new THREE.CylinderGeometry(2.7,3.1,3.2,12), polishedMarble, 0,15.6,0);
    add(tower, new THREE.SphereGeometry(2.8,16,10,0,Math.PI*2,0,Math.PI/2), marble, 0,17.2,0,1,.72,1);
    add(tower, new THREE.CylinderGeometry(.12,.22,3.2,8), metal, 0,20.1,0);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;add(tower,new THREE.CylinderGeometry(.12,.18,8.5,7),polishedMarble,Math.cos(a)*4.25,4.4,Math.sin(a)*4.25);}
    const arch = new THREE.Group(); arch.position.set(-23,0,22); arch.rotation.y=-Math.PI/4; park.add(arch);
    add(arch,new THREE.BoxGeometry(13,.6,5),stone,0,.3,0);
    for(const x of [-4.5,4.5]){add(arch,new THREE.CylinderGeometry(.65,.8,7.5,12),marble,x,4.05,0);add(arch,new THREE.CylinderGeometry(1.05,1.05,.35,12),metal,x,7.9,0);}
    add(arch,new THREE.BoxGeometry(12,1.2,5.2),polishedMarble,0,8.25,0);
    add(arch,new THREE.TorusGeometry(1.3,.14,8,24),metal,0,8.35,2.7);
    const fountain = new THREE.Group(); park.add(fountain);
    add(fountain,new THREE.CylinderGeometry(8.2,8.7,.8,40),stone,0,.4,0);
    add(fountain,new THREE.CylinderGeometry(7.4,7.4,.12,40),polishedMarble,0,.86,0);
    const water=new THREE.MeshPhysicalMaterial({color:0x5d9da8,roughness:.12,metalness:.16,clearcoat:1,transparent:true,opacity:.86});
    add(fountain,new THREE.CylinderGeometry(7.05,7.05,.08,40),water,0,.94,0);
    add(fountain,new THREE.CylinderGeometry(.7,1.1,3.2,12),metal,0,2.55,0);
    add(fountain,new THREE.SphereGeometry(.65,10,8),polishedMarble,0,4.25,0,1,1.2,1);
  }
}
