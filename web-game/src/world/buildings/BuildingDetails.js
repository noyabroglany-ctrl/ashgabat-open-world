import * as THREE from 'three';
function setUv2(geometry){if(geometry.attributes.uv&&!geometry.attributes.uv2)geometry.setAttribute('uv2',geometry.attributes.uv);return geometry;}
function makeInstances(geometry,material,matrices,parent){
  if(!matrices.length)return null;
  const mesh=new THREE.InstancedMesh(setUv2(geometry),material,matrices.length);
  matrices.forEach((matrix,index)=>mesh.setMatrixAt(index,matrix));
  mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.castShadow=false;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
export function addBuildingDetails(group,record,materials){
  const {width,depth,floors,type}=record,windows=[],balconyDecks=[],balconyRails=[],lightWindows=[];
  const dummy=new THREE.Object3D(),windowGeo=new THREE.PlaneGeometry(type==='office'?1.05:1.3,type==='office'?1.75:1.55);
  let windowIndex=0;const spacing=type==='office'?2.35:2.75;
  for(let floor=1;floor<floors;floor++){
    const y=floor*3.15+.25;
    for(let x=-width/2+1.4;x<width/2-.8;x+=spacing)for(const side of [1,-1]){
      dummy.position.set(x,y,side*(depth/2+.07));dummy.rotation.set(0,side<0?Math.PI:0,0);dummy.updateMatrix();
      (windowIndex%6===0?lightWindows:windows).push(dummy.matrix.clone());windowIndex++;
    }
    for(let z=-depth/2+1.4;z<depth/2-.8;z+=spacing)for(const side of [1,-1]){
      dummy.position.set(side*(width/2+.07),y,z);dummy.rotation.set(0,side>0?Math.PI/2:-Math.PI/2,0);dummy.updateMatrix();
      (windowIndex%6===0?lightWindows:windows).push(dummy.matrix.clone());windowIndex++;
    }
    if((type==='residential'||type==='office')&&floor%2===0){
      const x=-width/2+3.2;dummy.position.set(x,floor*3.15-.18,depth/2+.5);dummy.rotation.set(0,0,0);dummy.updateMatrix();balconyDecks.push(dummy.matrix.clone());
      dummy.position.set(x,floor*3.15+.45,depth/2+.82);dummy.updateMatrix();balconyRails.push(dummy.matrix.clone());
    }
  }
  makeInstances(windowGeo,materials.glass,windows,group);
  const lit=makeInstances(new THREE.PlaneGeometry(1.3,1.55),materials.windowLight,lightWindows,group);
  makeInstances(new THREE.BoxGeometry(1.8,.14,.72),materials.metal,balconyDecks,group);
  makeInstances(new THREE.BoxGeometry(1.8,.1,.08),materials.polishedMarble,balconyRails,group);
  const doorMaterial=['shop','mall','cafe'].includes(type)?materials.darkGlass:materials.polishedMarble;
  const door=new THREE.Mesh(setUv2(new THREE.BoxGeometry(type==='civic'?2.5:1.6,2.45,.18)),doorMaterial);
  door.position.set(0,1.25,depth/2+.12);group.add(door);
  if(['shop','mall','cafe'].includes(type)){
    const awning=new THREE.Mesh(setUv2(new THREE.BoxGeometry(width*.72,.28,1.25)),materials.metal);awning.position.set(0,3.15,depth/2+.48);group.add(awning);
    const sign=new THREE.Mesh(setUv2(new THREE.BoxGeometry(width*.58,.42,.1)),materials.darkGlass);sign.position.set(0,2.75,depth/2+.13);group.add(sign);
  }
  if(type==='civic'){
    const columns=[];for(let x=-width*.3;x<=width*.3;x+=width*.3){dummy.position.set(x,2.25,depth/2+.38);dummy.rotation.set(0,0,0);dummy.updateMatrix();columns.push(dummy.matrix.clone());}
    makeInstances(new THREE.CylinderGeometry(.28,.34,4.5,10),materials.polishedMarble,columns,group);
  }
  return lit;
}
