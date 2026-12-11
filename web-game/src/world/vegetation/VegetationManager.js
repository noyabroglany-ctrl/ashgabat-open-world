import * as THREE from 'three';
function addInstances(scene, geometry, material, matrices, count) {
  const mesh=new THREE.InstancedMesh(geometry,material,matrices.length);
  matrices.forEach((matrix,index)=>mesh.setMatrixAt(index,matrix));
  mesh.count=Math.min(count,matrices.length);mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();scene.add(mesh);return mesh;
}
function matrix(dummy,x,y,z,sx=1,sy=1,sz=1){dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(0,0,0);dummy.updateMatrix();return dummy.matrix.clone();}
export class VegetationManager {
  constructor(scene,materials){this.scene=scene;this.materials=materials;this.lamps=[];this.buildPark();this.buildStreetTrees();this.buildStreetFurniture();}
  buildPark(){
    const park=new THREE.Group();park.position.set(50,0,50);this.scene.add(park);
    const lawn=new THREE.Mesh(new THREE.PlaneGeometry(68,68),this.materials.grass);lawn.rotation.x=-Math.PI/2;lawn.position.y=-.01;park.add(lawn);
    for(let i=-2;i<=2;i++){const a=new THREE.Mesh(new THREE.PlaneGeometry(3.2,68),this.materials.ceramic);a.geometry.setAttribute('uv2',a.geometry.attributes.uv);a.rotation.x=-Math.PI/2;a.position.set(i*13,.02,0);park.add(a);const b=new THREE.Mesh(new THREE.PlaneGeometry(68,3.2),this.materials.ceramic);b.geometry.setAttribute('uv2',b.geometry.attributes.uv);b.rotation.x=-Math.PI/2;b.position.set(0,.025,i*13);park.add(b);}
    const dummy=new THREE.Object3D(),flowers=[];for(let i=0;i<36;i++){const a=i/36*Math.PI*2;flowers.push(matrix(dummy,Math.cos(a)*17,.42,Math.sin(a)*17,.35,.35,.35));}
    addInstances(park,new THREE.SphereGeometry(1,6,5),this.materials.flowerA,flowers.slice(0,18),18);
    addInstances(park,new THREE.SphereGeometry(1,6,5),this.materials.flowerB,flowers.slice(18),18);
    const shrubs=[];for(let i=0;i<20;i++){const a=i*Math.PI*2/20;shrubs.push(matrix(dummy,Math.cos(a)*30,.55,Math.sin(a)*30,1.1,.7,1.1));}
    this.parkShrubs=addInstances(park,new THREE.SphereGeometry(1,7,6),this.materials.leaf,shrubs,20);
  }
  buildStreetTrees(){
    const trunks=[],crowns=[],dummy=new THREE.Object3D();
    for(let p=-200;p<=200;p+=50)for(let q=-225;q<=225;q+=25)for(const side of [-1,1]){const x=p+side*12;trunks.push(matrix(dummy,x,1.1,q));crowns.push(matrix(dummy,x,3,q,1,1.1,1));}
    this.treeCount=trunks.length;
    this.trunks=addInstances(this.scene,new THREE.CylinderGeometry(.18,.24,2.2,6),this.materials.wood,trunks,this.treeCount);
    this.crowns=addInstances(this.scene,new THREE.SphereGeometry(1.45,7,6),this.materials.leaf,crowns,this.treeCount);
    const bushes=[];for(let x=-220;x<=220;x+=22){bushes.push(matrix(dummy,x,.55,-215,1.2,.7,1.2));bushes.push(matrix(dummy,x,.55,215,1.2,.7,1.2));}
    this.streetShrubs=addInstances(this.scene,new THREE.SphereGeometry(1,6,5),this.materials.leaf,bushes,bushes.length);
  }
  buildStreetFurniture(){
    this.bulbMaterial=new THREE.MeshStandardMaterial({color:0xffdfa5,emissive:0xffc66e,emissiveIntensity:0});
    const poles=[],arms=[],bulbs=[],dummy=new THREE.Object3D();
    for(let p=-200;p<=200;p+=100)for(let q=-220;q<=220;q+=40)for(const side of [-1,1]){
      const x=p+side*12,z=q,lx=x+side*2.3;
      poles.push(matrix(dummy,lx,2.9,z,.16,5.8,.16));arms.push(matrix(dummy,lx,5.75,z,.85,.16,.25));bulbs.push(matrix(dummy,lx,5.55,z,.22,.22,.22));
      // About one in six lamps gets a real point light: enough coverage without hundreds of mobile lights.
      if(this.lamps.length%6===0){const light=new THREE.PointLight(0xffdca0,0,25,2);light.position.set(lx,5.55,z);this.scene.add(light);this.lamps.push({light});}else this.lamps.push({light:null});
    }
    addInstances(this.scene,new THREE.BoxGeometry(1,1,1),this.materials.lamp,poles,poles.length);
    addInstances(this.scene,new THREE.BoxGeometry(1,1,1),this.materials.metal,arms,arms.length);
    addInstances(this.scene,new THREE.SphereGeometry(1,6,5),this.bulbMaterial,bulbs,bulbs.length);
    const benches=[];for(let p=-200;p<=200;p+=100)for(let q=-220;q<=220;q+=40)benches.push(matrix(dummy,p+12,.62,q,2.2,.22,.65));
    this.benches=addInstances(this.scene,new THREE.BoxGeometry(1,1,1),this.materials.polishedMarble,benches,benches.length);
  }
  setQuality(level){const factor=level==='low'?.5:level==='medium'?.75:1;this.trunks.count=Math.floor(this.treeCount*factor);this.crowns.count=Math.floor(this.treeCount*factor);this.streetShrubs.visible=level!=='low';this.parkShrubs.visible=level!=='low';}
}
