import * as THREE from 'three';
import './style.css';

const root = document.querySelector('#game-root');
const loading = document.querySelector('#loading');
const countLabel = document.querySelector('#collect-count');
const message = document.querySelector('#message');
const complete = document.querySelector('#complete');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ec4dc);
scene.fog = new THREE.Fog(0x9ec4dc, 65, 190);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 260);
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
root.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe8f4ff, 0x88745a, 2.0));
const sun = new THREE.DirectionalLight(0xffe4b0, 2.2);
sun.position.set(-35, 65, 25);
scene.add(sun);

const mat = (color, roughness=0.9) => new THREE.MeshStandardMaterial({ color, roughness });
const marble = mat(0xe7e1d4), pale = mat(0xf4efe4), gold = mat(0xb99553), glass = mat(0x8eabb7), roadMat = mat(0x303940), sidewalkMat = mat(0xb8b4a8), green = mat(0x607b58), dark = mat(0x26323a);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(240,240), mat(0xc7c1b3));
ground.rotation.x = -Math.PI/2; ground.position.y=-0.08; scene.add(ground);

const road = new THREE.Mesh(new THREE.PlaneGeometry(17,190), roadMat);
road.rotation.x=-Math.PI/2; road.position.set(0,0,0); scene.add(road);
const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(190,15), roadMat);
crossRoad.rotation.x=-Math.PI/2; crossRoad.position.y=0.01; scene.add(crossRoad);

for(let i=-88;i<=88;i+=8){
  const dash=new THREE.Mesh(new THREE.PlaneGeometry(0.18,3.2),mat(0xd9d4c8));
  dash.rotation.x=-Math.PI/2;dash.position.set(0,0.025,i);scene.add(dash);
}
function box(w,h,d,material,x,y,z,parent=scene){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  m.position.set(x,y,z);parent.add(m);return m;
}
function addBuilding(x,z,w,d,h,variant=0){
  const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);
  box(w,h,d,variant%2?pale:marble,0,h/2,0,group);
  box(w+0.8,.45,d+0.8,gold,0,h+.22,0,group);
  box(w*.72,.35,d*.72,pale,0,h+.62,0,group);
  box(w*.42,.5,d*.42,gold,0,h+.98,0,group);
  for(let y=2.2;y<h-1;y+=2.6){
    for(let sx=-w/2+1;sx<w/2-0.5;sx+=2.1){
      box(.85,1.15,.08,glass,sx,y,d/2+.045,group);
      box(.85,1.15,.08,glass,sx,y,-d/2-.045,group);
    }
    for(let sz=-d/2+1;sz<d/2-0.5;sz+=2.2){
      box(.08,1.15,.85,glass,w/2+.045,y,sz,group);
      box(.08,1.15,.85,glass,-w/2-.045,y,sz,group);
    }
  }
  // Decorative front columns and a shallow entrance.
  for(let cx=-w*.32;cx<=w*.32;cx+=w*.32){
    const col=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,3.1,8),pale);
    col.position.set(cx,1.55,d/2+.18);group.add(col);
  }
}
const blocks=[[-25,-25],[-25,25],[25,-25],[25,25],[-52,0],[52,0],[0,-55],[0,55]];
blocks.forEach(([x,z],i)=>addBuilding(x,z, i%3===0?17:14, i%2?16:18, 13+(i%4)*4,i));
function addTree(x,z){
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,2,7),mat(0x72543a));trunk.position.set(x,1,z);scene.add(trunk);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(1.45,8,7),green);crown.position.set(x,3,z);crown.scale.y=1.1;scene.add(crown);
}
for(let z=-80;z<=80;z+=13){addTree(-11,z);addTree(11,z)}
for(let x=-78;x<=78;x+=14){addTree(x,-10);addTree(x,10)}
// Street lamps.
for(let z=-78;z<=78;z+=20){
  for(const x of [-9.7,9.7]){
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.11,4.5,6),dark);pole.position.set(x,2.25,z);scene.add(pole);
    box(.8,.1,.12,gold,x+(x<0?.35:-.35),4.45,z);
  }
}

// Player: low-poly capsule, neutral original placeholder.
const player=new THREE.Group();scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.9,4,8),mat(0x344f62));
body.position.y=1.05;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.32,10,8),mat(0xc89b76));head.position.y=1.95;player.add(head);
const shirt=new THREE.Mesh(new THREE.BoxGeometry(.78,.28,.42),gold);shirt.position.set(0,1.25,.02);player.add(shirt);
player.position.set(0,0,24);

const markers=[];
for(let i=0;i<5;i++){
  const a=new THREE.Group();
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.75,.12,6,16),gold);ring.rotation.x=Math.PI/2;a.add(ring);
  const orb=new THREE.Mesh(new THREE.OctahedronGeometry(.42),mat(0xffe6a2,.4));orb.position.y=.35;a.add(orb);
  a.position.set([-35,35,-47,47,0][i],1.5,[-34,-34,34,34,-72][i]);scene.add(a);markers.push(a);
}
let found=0, yaw=0, pitch=.24, jumpVelocity=0, onGround=true, running=false;
const input={x:0,y:0};
const clock=new THREE.Clock();
const cameraTarget=new THREE.Vector3();
const forward=new THREE.Vector3(), right=new THREE.Vector3();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function updateCamera(dt){
  const target=new THREE.Vector3(player.position.x,player.position.y+1.45,player.position.z);
  const distance=7.2;
  const horizontal=Math.cos(pitch)*distance;
  camera.position.lerp(new THREE.Vector3(target.x+Math.sin(yaw)*horizontal,target.y+Math.sin(pitch)*distance+1.1,target.z+Math.cos(yaw)*horizontal),1-Math.pow(.001,dt));
  camera.lookAt(target);
}
function showMessage(text){message.textContent=text}
function updatePlayer(dt){
  forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
  right.set(Math.cos(yaw),0,-Math.sin(yaw));
  const move=new THREE.Vector3().addScaledVector(right,input.x).addScaledVector(forward,-input.y);
  if(move.lengthSq()>.02){
    move.normalize();const speed=running?8.2:4.5;
    player.position.addScaledVector(move,speed*dt);
    player.rotation.y=Math.atan2(move.x,move.z);
    body.rotation.x=Math.sin(clock.elapsedTime*10)*.045;
  }
  player.position.x=clamp(player.position.x,-92,92);
  player.position.z=clamp(player.position.z,-92,92);
  if(!onGround){jumpVelocity-=19*dt;player.position.y+=jumpVelocity*dt;if(player.position.y<=0){player.position.y=0;jumpVelocity=0;onGround=true}}
  markers.forEach((m,i)=>{
    m.rotation.y+=dt*1.2;m.position.y=1.5+Math.sin(clock.elapsedTime*2+i)*.18;
    if(m.visible && m.position.distanceTo(player.position)<2.5){m.visible=false;found++;countLabel.textContent=found+' / 5';showMessage('Nyşan tapyldy! '+found+'/5');if(found===5)complete.hidden=false}
  });
}
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  updatePlayer(dt);updateCamera(dt);renderer.render(scene,camera);
}
animate();loading.remove();

// Touch joystick on the left; right half drag rotates the camera.
const zone=document.querySelector('#joystick-zone'), base=document.querySelector('#joystick-base'), stick=document.querySelector('#joystick-stick');
let joyPointer=null, lookPointer=null, lastX=0,lastY=0;
function setJoy(e){
  const r=base.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  const dx=e.clientX-cx,dy=e.clientY-cy,limit=36,len=Math.hypot(dx,dy),scale=len>limit?limit/len:1;
  const sx=dx*scale,sy=dy*scale;stick.style.transform=`translate(${sx}px,${sy}px)`;
  input.x=sx/limit;input.y=sy/limit;
}
zone.addEventListener('pointerdown',e=>{joyPointer=e.pointerId;zone.setPointerCapture(e.pointerId);setJoy(e)});
zone.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)setJoy(e)});
function clearJoy(e){if(e.pointerId!==joyPointer)return;joyPointer=null;input.x=0;input.y=0;stick.style.transform='translate(0,0)'}
zone.addEventListener('pointerup',clearJoy);zone.addEventListener('pointercancel',clearJoy);
renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientX>innerWidth*.43){lookPointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)}});
renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerId!==lookPointer)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;yaw-=dx*.006;pitch=clamp(pitch+dy*.003,-.05,.75)});
function endLook(e){if(e.pointerId===lookPointer)lookPointer=null}
renderer.domElement.addEventListener('pointerup',endLook);renderer.domElement.addEventListener('pointercancel',endLook);
document.querySelector('#jump-button').addEventListener('pointerdown',e=>{e.preventDefault();if(onGround){jumpVelocity=7;onGround=false}});
const runButton=document.querySelector('#run-button');
runButton.addEventListener('pointerdown',e=>{e.preventDefault();running=true});
['pointerup','pointercancel','pointerleave'].forEach(type=>runButton.addEventListener(type,()=>running=false));
document.querySelector('#continue-button').addEventListener('click',()=>{complete.hidden=true;showMessage('Şäheri öwrenmegi dowam etdirip bilersiňiz.')});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))});
