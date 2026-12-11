# Ashgabat Open World

An original Android 3D open-world prototype set in an Ashgabat-inspired city.

## Active implementation

The active Android implementation is in `web-game/`, using Three.js, Vite and Capacitor 7. Unity source remains preserved in the repository as a legacy implementation and is not the active build path.

## Stage 3 — living city prototype

- Preserves the 500 × 500 city, Stage 1 character, Stage 2 architecture, day/night system and landscape touch controls.
- Pooled pedestrian NPCs with procedural walk/run/idle/wait/sit/talk/turn/look states, sidewalk route loops, crossing waits, building checks and local separation.
- Pooled taxi, car, bus and truck models following waypoint loops; shared signal phases, basic speed control, vehicle spacing and building/vehicle collision response.
- One bus route with three marked stops; the player can board as a passenger. Nearby cars can be entered, driven and exited with mobile controls.
- Interactions for NPC conversations, park benches, a toggleable shop door, buses and cars.
- Mini-map, location/player-state/FPS labels, vehicle speed HUD and synthetic Web Audio ambience/engine tone.
- LOW / MEDIUM / HIGH presets control active NPC and traffic counts; high quality drops to medium automatically if measured FPS remains below 24 for a sampling interval.

## Run the web prototype

Requirements: Node.js 20+.

```bash
cd web-game
npm install
npm run dev
```

## Android APK

GitHub Actions workflow: `.github/workflows/web-android-apk.yml`.

It builds the Vite web app, generates the Capacitor Android wrapper, runs Gradle `assembleDebug`, and uploads an unsigned debug APK as the `ashgabat-open-world-debug-apk` artifact. No Unity license is required for this workflow.

## Verification and limitations

See `PROJECT_STATUS.md`, `TODO.md` and `CHANGELOG.md`. Stage 2's GitHub Actions run #18 built and uploaded the APK successfully. Stage 3's Android build is triggered by its source commit and must be checked before claiming a new APK. Physical-device tests remain outstanding.

NPCs and vehicles are procedural prototypes rather than detailed imported assets or fully skeletal simulations. The shop door opens but does not yet lead to a furnished building interior; bus passenger counts are simulated. Traffic rules and navigation are intentionally simplified. No baked GI, Unity Scenes/Prefabs or Unity LOD Groups are used. The legacy Unity source remains preserved but inactive.



## Stage 1 — realistic player character

- Added a generated, rigged human GLB pipeline using Ara 3D Gen (pinned CLI version 0.9.0) on GitHub Actions.
- Added Three.js GLTFLoader integration, AnimationMixer cross-fades, clip-name matching and a capsule fallback.
- Player movement/physics now lives in a dedicated PlayerController; the existing joystick, camera drag, city collision and run/jump UI remain connected.
- Android wrapper is set to landscape orientation after Capacitor generation.
- See [Stage 1 technical notes](web-game/Documentation/STAGE_1_REALISTIC_PLAYER.md) and [asset licenses](web-game/ASSET_LICENSES.md).
- The model is generated during CI and is not stored as a binary in Git. GitHub Actions run #15 succeeded and uploaded `ashgabat-open-world-debug-apk` (10,384,436-byte ZIP, available until 2027-03-11). The APK still needs installation and testing on a physical phone.


## Stage 2 — city visual upgrade

- Procedural PBR materials: white/polished marble, concrete, stone, asphalt and ceramic tile with generated base-colour, normal, roughness and AO maps.
- Building variants include civic, residential, private homes, shops, cafes, malls, offices and multi-storey parking.
- Shared instanced building shells, facade windows, balconies, road markings, street trees, shrubs and furniture reduce repeated geometry overhead.
- Added original Ashgabat-inspired marble landmark tower, monumental arch and upgraded fountain; these are stylized original designs, not surveyed replicas.
- Added bus shelters, road signs and static traffic-signal props (no traffic logic).
- LOW / MEDIUM / HIGH graphics setting is available in the in-game time panel and is saved locally. HIGH enables a bounded 1024px directional shadow map.
- No external city model or texture pack was imported. See `web-game/ASSET_LICENSES.md`.
