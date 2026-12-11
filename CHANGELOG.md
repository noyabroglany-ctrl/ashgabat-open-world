## 2026-12-11 — Stage 3 living city prototype

- Added pooled procedural NPCs with route-based pedestrian movement, waiting/crossing logic, idle/sit/talk/look/run/turn states, building checks and local separation.
- Added pooled car, taxi, bus and truck prototypes with waypoint traffic AI, acceleration, braking, steering, following distance, simple collision handling and synchronized traffic-light phases.
- Added three bus stops, bus dwell behaviour and passenger camera mode; player can enter/drive/exit nearby cars with mobile vehicle controls.
- Added NPC conversation, bench sit/stand and shop-door toggle interactions.
- Added mini-map, location/player-state/FPS/vehicle-speed HUD, LOW/MEDIUM/HIGH population limits and basic FPS fallback.
- Added AudioManager with synthesized Web Audio ambience and engine tone; no external audio/music files.
- Vehicle head/tail emissive lighting now responds to day/night state.
- Added Stage 3 system tests and documentation. CI/APK result pending; no phone test or measured FPS is claimed.

# Changelog

## 2026-12-11 — Stage 3 Ashgabat-inspired district

- Added `web-game/src/world/CityWorld.js` with modular district, road, building, environment and day/night managers.
- Expanded the playable area from the original small test pad to a 500 × 500 procedural district.
- Added a 5-by-5 road grid, sidewalks, lane markings and crosswalks; road markings use instancing to reduce draw calls.
- Added varied procedural marble-style residential, private-house, shop, cafe, mall and civic building shells with window facades, roofs, entrances and selected columns.
- Added a park, fountain, paths, trees, benches, flowers and street lamps.
- Added day/night progression, time presets/speed controls, sun/hemisphere lighting, sky/fog changes and automatic street-lamp glow.
- Preserved the third-person player and mobile controls; added building collision checks and camera obstruction handling.
- Added Android-oriented instancing, limited point lights, capped pixel ratio and distance-based facade/roof detail visibility.
- Source commit: `059e39d87dca7830fb038b850dd20c269f220a55`.
- GitHub Actions run #8 succeeded: Vite production build, Capacitor Android project generation, Gradle `assembleDebug` and APK artifact upload all passed. Artifact size: 3,858,315 bytes (~3.86 MB). No device test or FPS claim is made.
- Unity Editor-specific Scene/Prefab/URP deliverables were not created because the active implementation is Three.js; legacy Unity files were not modified.

## 2026-12-11 — Three.js mobile prototype

- Started the Unity-free active implementation in `web-game/` on branch `web-game-threejs`.
- Added Three.js/Vite client with a procedural Ashgabat-inspired test district, player placeholder, mobile joystick, camera drag, jump/run and collectible objective.
- Added Capacitor Android configuration and GitHub Actions workflow for an unsigned debug APK.
- Corrected the initial missing npm lockfile cache-path issue in the Android workflow.

## 2026-12-11 — Legacy Unity Stage 2 source

- Added CharacterController player movement, third-person camera, mobile controls, HUD/pause and Editor scene generator.
- Unity Editor generation, compilation, Play Mode, Android build and physical-device tests remain pending.


## 2026-12-11 — Stage 1 realistic player implementation

- Added a generated rigged human GLB pipeline using Ara 3D Gen CLI 0.9.0; character binaries are generated in CI, not committed.
- Added PlayerModel, PlayerAnimationController, PlayerController, CharacterAssets and AnimationClipMap modules.
- Added actual-clip-only animation lookup, cross-fades and a fallback placeholder for model load failures.
- Integrated the model and controller into the existing main.js while retaining the district, joystick, camera drag, jump/run controls and collision interface.
- Added animation clip mapping tests, GLB skeleton/animation validation and Android landscape manifest patch.
- Added Stage 1 documentation and asset license notes.
- GitHub Actions run #15 succeeded: animation mapping tests 2/2; GLB generated and validated (44,634 triangles, 11 clips); Vite build, Capacitor generation, landscape manifest patch, Gradle APK build and artifact upload all passed.
- Artifact: `ashgabat-open-world-debug-apk`, ZIP size 10,384,436 bytes; expires 2027-03-11. No physical-device test or FPS claim is made.


## 2026-12-11 — Stage 2 city visual upgrade

- Refactored the procedural city into focused building, road, landmark, vegetation, lighting and graphics-quality modules without changing the active Three.js/Vite/Capacitor architecture.
- Added generated PBR texture maps and reusable marble, polished marble, concrete, stone, asphalt, ceramic, glass and metal materials.
- Added varied civic, residential, private-home, retail, cafe, mall, office and multi-storey parking building forms with facade windows, balconies, doors, columns and roof details.
- Added original Ashgabat-inspired marble landmark tower, monumental arch and upgraded fountain.
- Added bus shelters, road signs, static traffic-signal props, instanced street trees, shrubs, benches and street lights.
- Added LOW / MEDIUM / HIGH runtime graphics settings with pixel-ratio, detail-distance, vegetation-density and optional shadow adjustments.
- No third-party environment models or texture files were imported. The generated procedural assets are documented in `web-game/ASSET_LICENSES.md`.
- Automated build and physical-device verification pending.


## 2026-12-11 — Vehicle System Stage 3
- Added configurable fixed-step vehicle movement, touch controls, third-person vehicle camera, collision response, gear/speed HUD and optional Web Audio vehicle tone.
- Extended traffic vehicle classes and added automated vehicle-system tests.


## 2026-12-11 — Stage 5 building interiors completion pass

- Corrected the player world-coordinate clamp for streamed interiors and added floor-aware jump/landing.
- Selected enterable buildings by actual procedural category instead of arbitrary record indices.
- Added apartment room partitions, collision barriers, bathroom fixtures and improved furniture collision bounds.
- Added procedural idle NPC figures for shops, restaurants, offices and hotels.
- Added lazily generated office/hotel floors with working floor selection, up to three levels.
- Fixed entrance door/exit flow and require the door to be open before leaving.
- Added demonstration product selection, shopping basket and checkout total; no payment integration.
- Added indoor minimap/floor label and quality-aware interior lighting/materials.
- Added automated tests for interior lifecycle, movement bounds, floor height, room partitions, NPCs and indoor minimap.
- Physical Android testing remains pending; no device FPS or memory result is claimed.


## 2026-12-11 — Stage 5 completion pass (5A–5E)

- Replaced interior NPC placeholder-only behavior with independently cloned rigged GLB characters using SkeletonUtils and AnimationMixer; retained procedural fallback and added dialogue interactions.
- Added a true animated multi-floor elevator cabin, shaft, landing doors and player ride-along behavior for office/hotel interiors.
- Added CI-generated GLB furnishing packs for shop, apartment, office, restaurant, mall and hotel; packs load lazily and procedural furniture remains as fallback.
- Added an in-game diagnostics panel for FPS, average/P95 frame time, long frames, optional JavaScript heap, pointer-event dispatch delay, gesture duration and session duration. Native RAM/thermal metrics remain unavailable through the current WebView bridge.
- GitHub Actions run #55 succeeded: 48/48 tests, character GLB generation and validation, six interior GLB packs, Vite build, Capacitor Android generation, Gradle debug APK and artifact upload.
- APK artifact ID: 16547341080; artifact name: ashgabat-open-world-debug-apk; ZIP size: 10,426,577 bytes.
- Physical Galaxy A17 testing and the 10–15 minute sustained run remain pending.
