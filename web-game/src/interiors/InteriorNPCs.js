import * as THREE from 'three';
function makeNPC(root,materials,x,z,role,index){
 const group=new THREE.Group();group.name='interior-npc-'+role;group.position.set(x,0,z);
 const shirt=new THREE.MeshStandardMaterial({color:[0x42677b,0x826347,0x536b55,0x725b7d][index%4],roughness:.9});
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.62,3,6),shirt);body.position.y=1.02;group.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.2,8,7),materials.npcSkin);head.position.y=1.58;group.add(head);
 const legs=[];
 for(const side of [-1,1]){
  const leg=new THREE.Mesh(new THREE.CylinderGeometry(.075,.09,.62,6),materials.npcDark);leg.position.set(side*.12,.36,0);group.add(leg);
  const arm=new THREE.Mesh(new THREE.CylinderGeometry(.065,.08,.56,6),shirt);arm.position.set(side*.34,1.05,0);arm.rotation.z=side*-.16;group.add(arm);legs.push(arm);
 }
 group.userData={role,phase:index*.9,arms:legs,shirt};root.add(group);
 return group;
}
export function createInteriorNPCs(root,type,materials){
 const positions={
  shop:[['shopkeeper',0,3.15]],
  restaurant:[['worker',5,3.35],['customer',-3.8,-.7],['customer',3.5,-.7]],
  office:[['receptionist',0,4.05],['staff',-3.7,-2.1],['staff',3.7,-2.1]],
  mall:[['shopkeeper',0,4.05],['customer',-3.8,-2.8]],
  hotel:[['receptionist',0,4.05],['staff',4.5,-2.7]]
 };
 return (positions[type]??[]).map(([role,x,z],i)=>makeNPC(root,materials,x,z,role,i));
}
export function updateInteriorNPCs(npcs,elapsed){
 for(const npc of npcs){const data=npc.userData;const t=elapsed+data.phase;npc.rotation.y=Math.sin(t*.35)*.12;data.arms.forEach((arm,i)=>{arm.rotation.z=(i===0?-1:1)*(.12+Math.sin(t*1.2+i)*.045);});}
}
