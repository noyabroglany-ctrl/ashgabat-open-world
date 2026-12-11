# Project status

Last updated: 2026-12-11

## Active milestone: Stage 3 — Ashgabat-inspired district (Three.js)

Status: **Stage 3 source committed and Android debug APK build succeeded in GitHub Actions.** This is the active Three.js implementation, not a Unity Scene.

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
- Building interiors, usable doors, traffic lights with signal logic, traffic AI and pedestrian AI are not implemented.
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
- Verification for this stage is pending until the new GitHub Actions run completes. No Samsung Galaxy A17 runtime or FPS result is claimed.
