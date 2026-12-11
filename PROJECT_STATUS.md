# Project status

Last updated: 2026-12-11

## Active implementation: Stage 3 — Living City (Three.js)

Status: **Stage 2 source and Android debug APK are verified in CI; Stage 3 Living City source is being added on the same active Three.js branch.** Stage 3 CI verification is recorded below.

- Active branch: `web-game-threejs`; Unity source remains preserved and untouched as the legacy implementation.
- Map footprint: 500 × 500 world units/metres, with a 5-by-5 road grid, asphalt avenues, sidewalks, lane markings and instanced crosswalk markings.
- Modular source: `src/world/CityWorld.js` exports `DistrictManager`, `RoadManager`, `BuildingManager`, `EnvironmentManager` and `DayNightController`.
- Environment: approximately 90 procedural building shells across residential, private-house, retail, cafe, mall and civic styles; marble-like finishes, roofs, entrances, window facades and selected columns.
- Park: central green area with paths, fountain, benches, trees and flower details.
- Street environment: instanced tree meshes, street lamps, emissive night bulbs and a limited number of real point lights.
- Day/night: sun direction and intensity, hemisphere light, sky/fog tint, automatic lamp illumination, time presets and time-speed control.
- Player: retained third-person placeholder and Stage 2 mobile joystick, camera drag, jump and run controls. Added building-area collision checks and camera obstruction raycast.
- Android rendering: pixel-ratio cap, no real-time shadow map, instanced tree/road/window meshes, and distance-based facade/roof detail visibility.
- Latest source commit: `059e39d87dca7830fb038b850dd20c269f220a55`.
- GitHub Actions run #8 succeeded: web production build, Capacitor Android project generation, Gradle debug APK build and artifact upload all passed. [Build run #8](https://github.com/noyabroglany-ctrl/ashgabat-open-world/actions/runs/48781261919). Artifact: `ashgabat-open-world-debug-apk`, 3,858,315 bytes (~3.86 MB), expires 2027-03-11.

### Not yet verified / limitations

- No Unity Editor is available here. No Unity `Ashgabat_District_01` Scene, Unity Prefabs, URP asset, baked lighting, LOD Groups or Unity occlusion-culling data were generated.
- This is a procedural Three.js environment, not photogrammetry or detailed imported 3D landmark assets. No accurate real-world street layout is claimed.
- Stage 3 adds prototype pedestrian AI, vehicle traffic, traffic-light phases and a demonstration shop-door interaction. Full building interiors and high-fidelity simulation remain unimplemented.
- Collision and camera-obstruction code are committed but still require interactive runtime testing; player movement on every street, door alignment and all building boundaries are not yet certified.
- APK build is verified by CI, but the APK has not been installed or tested on a phone. No Galaxy A17 performance test, 30–60 FPS result or touch-latency result is claimed.
- No texture compression or baked global illumination applies to the current procedural material setup. No reflection-probe system is included.

## Legacy Unity implementation

The Unity 6 / URP source is preserved in the repository but is not the active build path. Its Editor generation, C# compilation, Play Mode, Android build and device tests remain unverified. The old Unity workflow still requires a Unity license secret.

## Verification policy

A committed source scaffold is not a verified playable game. Do not claim a successful web build, APK build, installation, collision test or device performance result without its actual result.


## Stage 1 — realistic player model and skeletal animation (CI build verified; device test pending)

- Active branch remains `web-game-threejs`; no changes to `main` and no new repository.
- Added `web-game/src/player/PlayerModel.js`, `PlayerAnimationController.js`, `PlayerController.js`, `CharacterAssets.js` and `AnimationClipMap.js`.
- The current capsule placeholder remains as a runtime fallback if the local GLB fails to load.
- GitHub Actions now generates a medium-detail rigged GLB from Ara 3D Gen CLI 0.9.0, caches the source data, validates the GLB skeleton and required idle/walk/run/jump clips, and bundles it through Vite.
- Animation mapping only selects clips actually present in the GLB. Fall, land, turn and stop are optional and are not fabricated if absent.
- Existing Three.js/Vite/Capacitor architecture, procedural city, joystick, camera drag, collision checks and jump/run controls remain in place.
- Android manifest is patched to landscape orientation after Capacitor sync; browser preview shows a portrait-orientation warning.
- Added tests for animation clip-name mapping and missing optional clips; CI runs them before asset generation.
- Asset source and licensing notes: `web-game/ASSET_LICENSES.md`.
- Stage documentation: `web-game/Documentation/STAGE_1_REALISTIC_PLAYER.md`.

### Stage 1 verification boundary

- GitHub Actions run #15 succeeded: `npm test` 2/2, Ara 3D Gen export, GLB skeleton/animation validation, Vite production build, Capacitor Android generation, landscape manifest patch, Gradle `assembleDebug` and artifact upload all passed. [Stage 1 build run #15](https://github.com/noyabroglany-ctrl/ashgabat-open-world/actions/runs/48786062022).
- Generated GLB: 8,631,928 bytes, 44,634 triangles, 1 skin, 11 clips (Walk, Slouch walk, Model walk, Run, Walk backwards, Strafe left/right, Run leaning left/right, Jump, Idle). The model is 174 cm before runtime scaling to 1.82 m.
- Uploaded artifact: `ashgabat-open-world-debug-apk`, ZIP size 10,384,436 bytes, expires 2027-03-11. The APK build is verified; installation and runtime behavior are not.
- No installation or runtime test on the Samsung Galaxy A17 has been performed. Model appearance on-device, skeletal deformation, animation transitions, touch controls, collision and FPS still require device testing.


## Stage 2 — city architecture, PBR materials and Ashgabat-inspired landmarks

- Active branch: `web-game-threejs`; Stage 1 player model, animation controller, PlayerController, joystick, camera drag, jump/run controls and collision interface are retained.
- Kept the 500 × 500 district footprint, road grid, lot centers and central park location.
- Added modular BuildingMaterials, BuildingDetails and BuildingVariants modules. City materials use MeshStandardMaterial / MeshPhysicalMaterial with generated 128px base-colour, normal, roughness and AO maps.
- Building shells are batched by shared instanced geometry/material groups. Facade windows, selected lit windows, balcony rails, doors, storefront bands and civic columns add architectural variation.
- Building categories include residential, private house, retail, cafe, mall, civic, office and multi-storey parking.
- Added RoadDetails, LandmarkManager, VegetationManager and CityLighting modules. Road markings/curbs, street trees, shrubs, flowers, benches and lamps use instancing where appropriate.
- Added original Ashgabat-inspired marble tower, monumental arch and upgraded fountain. These are stylistic original designs, not exact or surveyed replicas of named landmarks.
- Added LOW / MEDIUM / HIGH graphics presets. Pixel ratio, facade detail visibility, vegetation instance count and optional directional shadow map are adjusted at runtime; preference is stored locally.
- No third-party city models or texture files were imported. PBR maps are generated in code. Stage 1 Ara 3D Gen character pipeline remains unchanged.
- Stage 2 verification completed in GitHub Actions run #18: tests, Vite build, Capacitor Android generation, Gradle APK build and artifact upload succeeded. No Samsung Galaxy A17 runtime or FPS result is claimed.


## Stage 3 — Living City prototype (source committed; CI verification pending)

- Active branch: `web-game-threejs`; parent source is Stage 2 commit `60b9153c947d168cf35f646670a0d1a6ac8422da`. No Unity files, `main` branch or repository structure were changed.
- NPC pool: 20 procedural humanoid instances; LOW / MEDIUM / HIGH activates 7 / 13 / 20. States include walking, running, idle, waiting, sitting, talking, turning and looking. NPCs use sidewalk loops, red-light crossing waits, building checks, local separation and distance-based visibility.
- Traffic pool: 9 procedural vehicles; LOW / MEDIUM / HIGH activates 3 / 6 / 9. Types include car, taxi, bus and truck. Waypoint loops, acceleration/braking, steering, signal response, following distance, simple vehicle separation and building collision checks are implemented.
- Traffic lights: procedural signals at the 5 × 5 road intersections share a synchronized north/south, yellow transition and east/west cycle. Pedestrian crossing logic waits for the designated crossing phase.
- Bus: one bus follows a fixed waypoint route and has three marked stops. Stop dwell and a simulated passenger counter are included. Player passenger mode follows the bus camera and supports exit.
- Player vehicles: nearby cars/taxis can be entered, driven and exited. Mobile controls replace pedestrian controls while driving; acceleration, reverse, steering and braking are supported.
- Interactions: NPC greeting, park bench sit/stand, shop-door toggle, board bus and enter vehicle. The door is a visual interaction only; no furnished building interior is included.
- HUD: mini-map with road grid, simplified building marks, park, bus stops, vehicles and player; current location/state/time, FPS, vehicle speed and interaction prompt.
- Audio: AudioManager generates low-level ambience and a vehicle engine tone with Web Audio oscillators. No third-party audio files or music are included.
- Day/night: street lamps remain controlled by CityLighting; vehicle headlight and tail-light emissive intensity follows daylight.
- Performance: pooled NPC/vehicle objects, quality-based active counts, distance culling, reusable procedural materials and a HIGH-to-MEDIUM fallback when sampled FPS is below 24. Existing Stage 2 InstancedMesh city assets remain intact.
- Automated tests cover navigation routes/crossings, NPC conversation state, signal phases, vehicle acceleration and interaction selection. GitHub Actions Vite/Gradle/APK results are pending until the Stage 3 workflow completes.

### Stage 3 verification boundary and known limitations

- Source-level implementation is not a substitute for runtime play testing. The new GitHub Actions run must pass tests, Vite build, Capacitor generation, Gradle APK build and artifact upload before the APK is marked built.
- No Samsung Galaxy A17 installation, frame-rate measurement, thermal test, touch latency test, camera/joystick test or visual QA has been performed.
- NPCs are lightweight procedural mesh characters with procedural limb motion, not rigged human GLBs. Route selection uses prebuilt sidewalk loops rather than a full navigation mesh/A* city graph.
- Traffic follows a small set of fixed waypoint loops; intersection priority, signal visuals, vehicle dimensions and collision response are simplified game logic.
- Bus passenger changes are simulated; no individual boarding animation or passenger seat system is implemented.
- The demonstration shop door does not open a furnished building interior.
- Audio is synthesized low-level ambience and engine tone, not realistic recorded city audio.
- Physical FPS and collision reliability are unverified. Do not claim a target FPS until measured on-device.


## Vehicle System Stage 3 — 2026-12-11

- Added modular vehicle configuration, fixed-step movement, collision response, touch input, follow camera, optional procedural engine audio and vehicle ownership manager.
- Extended the existing traffic vehicle controller and manager without replacing the player controller or district systems.
- Automated test/build verification and physical-device status are recorded in the Stage 3 vehicle documentation.


## Stage 5 — enterable building interiors (completion pass in progress)

- Six building categories are selected from matching procedural city records: local shop, apartment, office, restaurant, mall and high-rise hotel.
- Interior spaces are generated on demand. Apartment layouts now include partition walls, collision boundaries, living/sleeping/kitchen/bathroom zones and bathroom fixtures.
- Added procedural shopkeepers, restaurant workers/customers, office staff and hotel reception figures with lightweight idle motion. These are low-poly procedural NPCs, not skeletal GLB characters.
- Office and hotel elevator panels lazily generate up to three floors and switch the player/camera to the selected floor. The PlayerController now uses interior movement bounds beyond the outdoor 500×500 coordinate clamp and supports floor-aware jumping.
- Entry door must be opened before leaving; exit restores the saved outdoor position and movement collision provider.
- Added demonstration shop product selection, basket and checkout total; no real payment. Restaurant menu remains demonstration-only.
- Added indoor minimap and floor label, interior NPC updates, quality-aware materials/lighting and disposal of loaded floor geometry on exit.
- Stage 5 follow-up source commit and CI verification are recorded in the latest GitHub Actions run. Physical Android runtime, sustained FPS, thermal and memory profiling remain unverified.


## Stage 5 completion pass — 2026-12-11

Branch: web-game-threejs  
Verified source commit: 4ec88c999bf0280a1c93c49a8d7c3b4fb6f5428a  
GitHub Actions run #55: https://github.com/noyabroglany-ctrl/ashgabat-open-world/actions/runs/48828593093

- 5A: Interior NPCs can be upgraded from procedural placeholders to independently cloned rigged GLB characters using Three.js SkeletonUtils and AnimationMixer. The player character GLB is generated in CI and shared as a template; procedural fallback remains when it cannot load. Current asset clip set supports the locomotion/idle clips present in the generated GLB; dedicated sit/talk skeletal clips are not supplied. NPC dialogue is a UI interaction, not a claim of lip-sync.
- 5B: Office/hotel interiors use a procedural lift cabin, shaft, landing doors and cabin doors. Door close/travel/open phases are animated; the player rides with the cabin, and floor state changes after arrival. Up to three floors are supported.
- 5C: CI generates six GLB furnishing packs (shop, apartment, office, restaurant, mall, hotel). GLB assets are loaded lazily and replace procedural furniture after load; procedural furniture remains the fallback.
- 5D: Added an in-game TEST diagnostics panel for current/average FPS, average/P95 frame time, long frames, JavaScript heap where exposed, pointer-event dispatch delay, gesture duration and elapsed session time. Native Android RAM and thermal status are explicitly reported as unavailable through the current WebView bridge.
- 5E: GitHub Actions run #55 passed 48/48 Node tests, Ara character GLB generation/validation, six interior GLB generation, Vite production build, Capacitor Android project generation, Gradle debug APK build and artifact upload.
- APK artifact: ashgabat-open-world-debug-apk, artifact ID 16547341080, size 10,426,577 bytes. Download from the run link above; the artifact is a ZIP containing the debug APK.
- No Galaxy A17 installation, visual review, sustained 10–15 minute run, thermal test or physical performance measurement has been performed. Those remain manual verification tasks. Do not infer device FPS from CI.
- main remains unchanged at 5452a45a5ca1c1f434d22e5c9e43fb54e4f68e5b.
