import * as THREE from 'three';

export class DayNightController {
  constructor(scene, sun, hemi, environment, onTime) {
    this.scene = scene;
    this.sun = sun;
    this.hemi = hemi;
    this.environment = environment;
    this.time = 10.5;
    this.speed = 0.025;
    this.paused = false;
    this.onTime = onTime;
    this.update(0);
  }
  update(dt) {
    if (!this.paused) this.time = (this.time + dt * this.speed) % 24;
    const angle = (this.time / 24) * Math.PI * 2 - Math.PI / 2;
    const elevation = Math.sin(angle);
    const daylight = THREE.MathUtils.smoothstep(elevation, -0.18, 0.28);
    const dusk = Math.max(0, 1 - Math.abs(this.time - 18) / 2.3);
    this.sun.position.set(Math.cos(angle) * 120, Math.max(-8, elevation * 150), Math.sin(angle) * 90);

    // Keep enough indirect illumination at night for roads, sidewalks and NPCs to remain legible.
    this.sun.intensity = 0.16 + daylight * 2;
    this.hemi.intensity = 0.62 + daylight * 1.18;

    const sky = new THREE.Color(0x1b2a45).lerp(new THREE.Color(0x9fc5df), daylight);
    sky.lerp(new THREE.Color(0xe9a16e), dusk * 0.36);
    this.scene.background.copy(sky);
    this.scene.fog.color.copy(sky);
    const night = daylight < 0.25;
    for (const lamp of this.environment.lamps) {
      if (lamp.light) lamp.light.intensity = night ? 2.15 : 0;
    }
    if (this.environment.bulbMaterial) this.environment.bulbMaterial.emissiveIntensity = night ? 2.2 : 0;
    if (this.environment.windowLightMaterial) this.environment.windowLightMaterial.emissiveIntensity = night ? 1.35 : 0;
    if (this.onTime) this.onTime(this.time, daylight);
  }
  setTime(value) { this.time = ((value % 24) + 24) % 24; this.update(0); }
  setSpeed(value) { this.speed = value; }
}
