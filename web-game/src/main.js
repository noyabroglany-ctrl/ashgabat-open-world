import * as THREE from 'three';
import './style.css';
import { DistrictManager, DayNightController } from './world/CityWorld.js';
import { PlayerModel } from './player/PlayerModel.js';
import { PlayerController } from './player/PlayerController.js';
import { applyGraphicsQuality, getSavedGraphicsQuality, GRAPHICS_QUALITY } from './settings/GraphicsQuality.js';

const root = document.querySelector('#game-root');
const loading = document.querySelector('#loading');
const countLabel = document.querySelector('#collect-count');
const message = document.querySelector('#message');
const complete = document.querySelector('#complete');
const timeLabel = document.querySelector('#time-label');
const timeButton = document.querySelector('#time-button');
const speedButton = document.querySelector('#speed-button');
const graphicsButton = document.querySelector('#graphics-button');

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

let graphicsQuality = getSavedGraphicsQuality();
function setGraphicsQuality(value) {
  graphicsQuality = applyGraphicsQuality(renderer, district, sun, value);
  try { globalThis.localStorage?.setItem('ashgabat.graphicsQuality', graphicsQuality); } catch {}
  if (graphicsButton) graphicsButton.textContent = 'GRAFIKA: ' + GRAPHICS_QUALITY[graphicsQuality].label;
}
setGraphicsQuality(graphicsQuality);
graphicsButton?.addEventListener('click', () => {
  const levels = ['low', 'medium', 'high'];
  setGraphicsQuality(levels[(levels.indexOf(graphicsQuality) + 1) % levels.length]);
});

// Player root and asynchronous realistic GLB loader; fallback stays visible if loading fails.
const player = new THREE.Group();
scene.add(player);
player.position.set(0, 0, 0);
const playerModel = new PlayerModel(player);
const playerController = new PlayerController(player, district, playerModel);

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

let found = 0, yaw = 0, pitch = 0.24, running = false;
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
  playerController.update(dt, { yaw, input, running });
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
  e.preventDefault(); playerController.jump();
});
const runButton = document.querySelector('#run-button');
runButton.addEventListener('pointerdown', e => { e.preventDefault(); running = true; });
['pointerup', 'pointercancel', 'pointerleave'].forEach(type => runButton.addEventListener(type, () => running = false));
document.querySelector('#continue-button').addEventListener('click', () => {
  complete.hidden = true; message.textContent = 'Şäheri öwrenmegi dowam etdirip bilersiňiz.';
});
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  applyGraphicsQuality(renderer, district, sun, graphicsQuality);
});
