import * as THREE from 'three';
import './style.css';
import { DistrictManager, DayNightController } from './world/CityWorld.js';

const root = document.querySelector('#game-root');
const loading = document.querySelector('#loading');
const countLabel = document.querySelector('#collect-count');
const message = document.querySelector('#message');
const complete = document.querySelector('#complete');
const timeLabel = document.querySelector('#time-label');
const timeButton = document.querySelector('#time-button');
const speedButton = document.querySelector('#speed-button');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fc5df);
scene.fog = new THREE.Fog(0x9fc5df, 95, 360);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 650);
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
root.prepend(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xe8f4ff, 0x766b5c, 1.6);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe4b7, 2.1);
sun.position.set(-70, 120, 55);
scene.add(sun);

const district = new DistrictManager(scene);
const dayNight = new DayNightController(scene, sun, hemi, district.environment, (time) => {
  const hour = Math.floor(time), minute = Math.floor((time - hour) * 60);
  timeLabel.textContent = String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0');
});

const mat = (color, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
function addBox(parent, w, h, d, material, x, y, z) {
  const object = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  object.position.set(x, y, z); parent.add(object); return object;
}

// Player appearance and Stage 2 mobile controls are preserved.
const player = new THREE.Group();
scene.add(player);
const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 0.9, 4, 8), mat(0x344f62));
body.position.y = 1.05; player.add(body);
const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), mat(0xc89b76));
head.position.y = 1.95; player.add(head);
const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.28, 0.42), mat(0xb99553));
shirt.position.set(0, 1.25, 0.02); player.add(shirt);
player.position.set(0, 0, 0);

const markers = [];
const markerMaterial = new THREE.MeshStandardMaterial({ color: 0xffd980, metalness: 0.25, roughness: 0.3 });
const markerPositions = [[-145, -145], [145, -145], [-145, 145], [145, 145], [50, 50]];
for (const [x, z] of markerPositions) {
  const group = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.12, 6, 18), markerMaterial);
  ring.rotation.x = Math.PI / 2; group.add(ring);
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.42), markerMaterial);
  orb.position.y = 0.45; group.add(orb);
  group.position.set(x, 1.4, z); scene.add(group); markers.push(group);
}

let found = 0, yaw = 0, pitch = 0.24, jumpVelocity = 0, onGround = true, running = false;
const input = { x: 0, y: 0 };
const clock = new THREE.Clock();
const target = new THREE.Vector3();
const desiredCamera = new THREE.Vector3();
const raycaster = new THREE.Raycaster();
const collidableMeshes = [];
scene.traverse(object => { if (object.isMesh && object.geometry.type === 'BoxGeometry') collidableMeshes.push(object); });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function updateCamera(dt) {
  target.set(player.position.x, player.position.y + 1.45, player.position.z);
  const distance = 7.2;
  const horizontal = Math.cos(pitch) * distance;
  desiredCamera.set(
    target.x + Math.sin(yaw) * horizontal,
    target.y + Math.sin(pitch) * distance + 1.1,
    target.z + Math.cos(yaw) * horizontal
  );
  const direction = desiredCamera.clone().sub(target);
  raycaster.set(target, direction.clone().normalize());
  raycaster.far = direction.length();
  const hits = raycaster.intersectObjects(collidableMeshes, false);
  if (hits.length) desiredCamera.copy(target).addScaledVector(direction.normalize(), Math.max(1.25, hits[0].distance - 0.35));
  camera.position.lerp(desiredCamera, 1 - Math.pow(0.001, dt));
  camera.lookAt(target);
}

function updatePlayer(dt) {
  const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
  const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const move = new THREE.Vector3().addScaledVector(right, input.x).addScaledVector(forward, -input.y);
  if (move.lengthSq() > 0.02) {
    move.normalize();
    const speed = running ? 8.2 : 4.5;
    const step = move.multiplyScalar(speed * dt);
    const nextX = player.position.clone(); nextX.x += step.x;
    if (!district.collides(nextX, 0.62)) player.position.x = nextX.x;
    const nextZ = player.position.clone(); nextZ.z += step.z;
    if (!district.collides(nextZ, 0.62)) player.position.z = nextZ.z;
    player.rotation.y = Math.atan2(step.x, step.z);
    body.rotation.x = Math.sin(clock.elapsedTime * 10) * 0.045;
  }
  player.position.x = clamp(player.position.x, -244, 244);
  player.position.z = clamp(player.position.z, -244, 244);
  if (!onGround) {
    jumpVelocity -= 19 * dt;
    player.position.y += jumpVelocity * dt;
    if (player.position.y <= 0) { player.position.y = 0; jumpVelocity = 0; onGround = true; }
  }
  for (let i = 0; i < markers.length; i++) {
    const marker = markers[i];
    if (!marker.visible) continue;
    marker.rotation.y += dt * 1.1;
    marker.position.y = 1.4 + Math.sin(clock.elapsedTime * 2 + i) * 0.18;
    if (marker.position.distanceTo(player.position) < 2.6) {
      marker.visible = false; found++;
      countLabel.textContent = found + ' / 5';
      message.textContent = 'Nyşan tapyldy! ' + found + '/5';
      if (found === 5) complete.hidden = false;
    }
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.04);
  dayNight.update(dt);
  updatePlayer(dt);
  updateCamera(dt);
  district.update(camera);
  renderer.render(scene, camera);
}
animate();
loading.remove();

// Time controls: cycle through day phases; speed button adjusts time progression.
const times = [7.5, 12, 17.5, 21.5, 2.5];
let timeIndex = 1, speedIndex = 0;
timeButton.addEventListener('click', () => {
  timeIndex = (timeIndex + 1) % times.length;
  dayNight.setTime(times[timeIndex]);
});
const speeds = [0.025, 0.07, 0.16];
speedButton.addEventListener('click', () => {
  speedIndex = (speedIndex + 1) % speeds.length;
  dayNight.setSpeed(speeds[speedIndex]);
  speedButton.textContent = ['1×', '3×', '6×'][speedIndex];
});

// Touch joystick on the left; right-side drag rotates the camera.
const zone = document.querySelector('#joystick-zone');
const base = document.querySelector('#joystick-base');
const stick = document.querySelector('#joystick-stick');
let joyPointer = null, lookPointer = null, lastX = 0, lastY = 0;
function setJoy(e) {
  const r = base.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const dx = e.clientX - cx, dy = e.clientY - cy, limit = 36;
  const len = Math.hypot(dx, dy), scale = len > limit ? limit / len : 1;
  const sx = dx * scale, sy = dy * scale;
  stick.style.transform = `translate(${sx}px,${sy}px)`;
  input.x = sx / limit; input.y = sy / limit;
}
zone.addEventListener('pointerdown', e => { joyPointer = e.pointerId; zone.setPointerCapture(e.pointerId); setJoy(e); });
zone.addEventListener('pointermove', e => { if (e.pointerId === joyPointer) setJoy(e); });
function clearJoy(e) {
  if (e.pointerId !== joyPointer) return;
  joyPointer = null; input.x = 0; input.y = 0; stick.style.transform = 'translate(0,0)';
}
zone.addEventListener('pointerup', clearJoy); zone.addEventListener('pointercancel', clearJoy);
renderer.domElement.addEventListener('pointerdown', e => {
  if (e.clientX > innerWidth * 0.43) {
    lookPointer = e.pointerId; lastX = e.clientX; lastY = e.clientY;
    renderer.domElement.setPointerCapture(e.pointerId);
  }
});
renderer.domElement.addEventListener('pointermove', e => {
  if (e.pointerId !== lookPointer) return;
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  yaw -= dx * 0.006; pitch = clamp(pitch + dy * 0.003, -0.05, 0.75);
});
function endLook(e) { if (e.pointerId === lookPointer) lookPointer = null; }
renderer.domElement.addEventListener('pointerup', endLook);
renderer.domElement.addEventListener('pointercancel', endLook);
document.querySelector('#jump-button').addEventListener('pointerdown', e => {
  e.preventDefault(); if (onGround) { jumpVelocity = 7; onGround = false; }
});
const runButton = document.querySelector('#run-button');
runButton.addEventListener('pointerdown', e => { e.preventDefault(); running = true; });
['pointerup', 'pointercancel', 'pointerleave'].forEach(type => runButton.addEventListener(type, () => running = false));
document.querySelector('#continue-button').addEventListener('click', () => {
  complete.hidden = true; message.textContent = 'Şäheri öwrenmegi dowam etdirip bilersiňiz.';
});
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35));
});
