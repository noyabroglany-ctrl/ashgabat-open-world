# Ashgabat Open World — Web/Android prototype

This folder is the new engine-independent game client. It uses Three.js + Vite and can be packaged for Android with Capacitor. The previous Unity source remains in the repository for reference; it is not used by this build.

## Local development
- Node.js 20+
- `cd web-game`
- `npm install`
- `npm run dev`

## Android APK
GitHub Actions workflow: `.github/workflows/web-android-apk.yml`.
It installs dependencies, builds the web client, creates the Capacitor Android wrapper, and runs Gradle `assembleDebug`. The APK is an unsigned debug APK suitable for initial device testing, not Play Store release.

## Current prototype
- Three-dimensional Ashgabat-inspired placeholder district.
- Third-person capsule player.
- Left virtual joystick, right-side camera drag, jump and run controls.
- Five collectible markers and a basic objective.
- Responsive touch UI.

## Known limitations
This is a first playable prototype scaffold, not a full city simulation. Buildings remain procedural placeholders. When the CI-generated player GLB is unavailable during local development, the capsule fallback is used. No traffic AI, pedestrian AI, detailed landmarks, save system, audio, missions beyond the collectible test, or performance test on a physical device is included yet.


## Stage 1 — realistic player

The Android workflow generates the rigged player GLB from Ara 3D Gen CLI 0.9.0 before the Vite build. The generated model is medium detail and includes the locomotion and jump groups plus the explicit idle clip. It is not committed as a binary.

- Player loader: `src/player/PlayerModel.js`
- Animation controller: `src/player/PlayerAnimationController.js`
- Movement/physics: `src/player/PlayerController.js`
- Asset URL: `/assets/characters/player.glb`
- Tests: `npm test`
- Asset validation: `node scripts/verify-character-glb.mjs public/assets/characters/player.glb`
- Landscape manifest patch: `scripts/set-android-landscape.mjs`
- License notes: `ASSET_LICENSES.md`

If the GLB is unavailable during local development, the original capsule-style placeholder is displayed. GitHub Actions run #15 built and uploaded the new APK. It still needs to be installed and tested on a physical Android device. The workflow runs `npm test`, generates and validates the GLB including idle, patches the generated Android activity tag for landscape mode, and then packages the APK.


## Stage 2 — city visual upgrade

The city now uses modular procedural environment systems under `src/world/`:
- `buildings/BuildingMaterials.js`, `BuildingDetails.js`, `BuildingVariants.js`
- `roads/RoadDetails.js`
- `landmarks/LandmarkManager.js`
- `vegetation/VegetationManager.js`
- `lighting/CityLighting.js`
- `settings/GraphicsQuality.js`

The city remains 500 × 500. Generated PBR maps are 128px CanvasTextures created at runtime; no external environment texture/model pack is required. The graphics button cycles LOW, MEDIUM and HIGH. These settings have not yet been validated on a physical Galaxy A17.


## Stage 3 — living city systems

- `src/ai/`: pooled procedural NPCs, sidewalk route loops, state-driven gait, crosswalk waits and local avoidance.
- `src/traffic/`: pooled vehicle traffic, waypoint AI and synchronized traffic signal phases.
- `src/vehicles/`: procedural car/taxi/bus/truck models and player driving controller.
- `src/transport/BusSystem.js`: one fixed bus route with three marked stops and a passenger-mode camera flow.
- `src/interactions/InteractionManager.js`: nearby object selection and activation.
- `src/audio/AudioManager.js`: synthesized Web Audio ambience/engine tone; no external audio files.
- `src/ui/`: simplified mini-map and mobile vehicle HUD.
- Population limits are LOW 7 NPC / 3 vehicles, MEDIUM 13 / 6, HIGH 20 / 9. NPC visibility is culled beyond about 105 world units; distant traffic is reduced.
- Player can talk to NPCs, sit on park benches, toggle the shop door, board the bus, and enter/drive/exit a nearby car.
- Prototype limitations: procedural NPC meshes are not rigged human characters; pathfinding and traffic are bounded waypoint systems; bus passenger changes are simulated; the shop door has no furnished interior. Device performance and runtime controls still need physical testing.
