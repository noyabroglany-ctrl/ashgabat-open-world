import * as THREE from 'three';
function box(root,mat,x,y,z,sx,sy,sz){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;root.add(m);return m;}
export function createFurniture(type,m){
 const g=new THREE.Group();g.name='furniture-'+type;
 if(type==='sofa'){box(g,m.fabric,0,.42,0,2.5,.72,.9);box(g,m.fabric,0,.92,-.34,2.5,.48,.22);for(const x of [-.92,.92])box(g,m.fabricLight,x,.78,.02,.5,.38,.82);}
 else if(type==='chair'){box(g,m.wood,0,.55,0,.85,.14,.82);box(g,m.wood,0,1.02,-.32,.85,.9,.13);for(const x of [-.32,.32])for(const z of [-.28,.28])box(g,m.darkWood,x,.27,z,.09,.54,.09);}
 else if(type==='table'){box(g,m.wood,0,.78,0,1.9,.14,1.15);for(const x of [-.78,.78])for(const z of [-.42,.42])box(g,m.darkWood,x,.38,z,.1,.76,.1);}
 else if(type==='bed'){box(g,m.darkWood,0,.28,0,2.2,.42,3.1);box(g,m.fabricLight,0,.58,.1,2.05,.22,2.82);box(g,m.ceramic,0,.78,-1.05,1.35,.18,.48);box(g,m.wood,0,.95,-1.56,2.2,1.25,.14);}
 else if(type==='wardrobe'||type==='shelf'||type==='kitchen'){const w=type==='shelf'?1.8:1.8;box(g,m.wood,0,1.25,0,w,2.5,.72);for(const y of [.55,1.25,1.95])box(g,m.darkWood,0,y,.38,1.72,.06,.05);if(type==='shelf')for(let i=0;i<4;i++){const item=new THREE.Mesh(new THREE.BoxGeometry(.28,.34,.25),i%2?m.ceramic:m.fabricLight);item.position.set(-.55+i*.36,1.55,.32);g.add(item);}}
 else if(type==='bathroom'){box(g,m.ceramic,-.35,.3,0,.85,.6,1.05);box(g,m.ceramic,.55,.38,-.15,.62,.76,.62);box(g,m.glass,0,1.15,-.42,1.45,1.8,.06);}
 else if(type==='elevator'){box(g,m.metal,0,1.5,0,1.7,3,.22);box(g,m.glass,0,1.45,.15,.9,2.5,.06);box(g,m.screen,.98,1.45,.05,.12,.38,.1);}
 else if(type==='desk'||type==='reception'){const w=type==='reception'?2.7:1.9;box(g,m.wood,0,.78,0,w,.16,.95);for(const x of [-w/2+.1,w/2-.1])box(g,m.darkWood,x,.38,0,.12,.76,.78);if(type==='reception')box(g,m.fabric,0,1.12,-.25,w,.55,.18);}
 else if(type==='computer'){box(g,m.metal,0,.68,0,.12,.5,.12);box(g,m.screen,0,1.1,-.04,.95,.62,.09);box(g,m.metal,0,.76,.28,.52,.035,.2);}
 else if(type==='lamp'){box(g,m.metal,0,.68,0,.12,1.35,.12);box(g,m.ceramic,0,1.48,0,.55,.36,.55);}
 else if(type==='plant'){box(g,m.ceramic,0,.21,0,.42,.42,.42);const leaf=new THREE.Mesh(new THREE.SphereGeometry(.48,8,7),m.green);leaf.position.y=.9;g.add(leaf);}
 g.userData.furnitureType=type;return g;
}
