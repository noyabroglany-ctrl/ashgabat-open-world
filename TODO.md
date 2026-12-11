# TODO

## Stage 3 — Three.js district

- [x] Preserve the Unity source and continue on the separate `web-game-threejs` branch.
- [x] Add a 500 × 500 Ashgabat-inspired procedural district.
- [x] Add road grid, asphalt, sidewalks, lane markings and crosswalks.
- [x] Add varied marble-style residential, private-house, retail, cafe, mall and civic building shells.
- [x] Add a park with paths, fountain, trees, benches and flowers.
- [x] Add modular DistrictManager, BuildingManager, RoadManager, EnvironmentManager and DayNightController.
- [x] Add day/night lighting, automatic street-lamp glow, time presets and time-speed control.
- [x] Add building collision checks and camera obstruction raycast.
- [x] Add mobile-oriented instancing, pixel-ratio cap and distance-based facade/roof detail visibility.
- [x] Confirm the Stage 3 GitHub Actions web build and Android APK build (run #8 succeeded; artifact uploaded).
- [ ] Install and test on Android; verify movement, collisions, camera obstruction, touch controls and performance.
- [ ] Improve detailed landmarks and add actual asset models/textures where available.
- [ ] Validate doors/building entry before implementing interiors.

## Explicitly out of Stage 3 scope

- [ ] Vehicle and traffic prototypes.
- [ ] Pedestrian NPCs.
- [ ] Mission/save systems.

## Legacy Unity implementation — preserved, not active

- [x] Unity 6 project structure, URP package and Stage 1/2 source.
- [ ] Unity Editor scene/prefab generation, compilation, Play Mode and device verification (only if Unity route is resumed).


## Stage 1 — realistic player character

- [x] Add GLTFLoader-based player model module with a capsule fallback.
- [x] Add AnimationMixer controller with cross-fades and actual-clip-only mapping.
- [x] Move player movement and jump physics into PlayerController while retaining existing mobile controls.
- [x] Add animation mapping tests and a GLB validation script.
- [x] Add Ara 3D Gen CI asset generation and caching; keep the generated binary out of Git.
- [x] Add Android landscape orientation and portrait preview warning.
- [x] Verify GitHub Actions asset generation, tests (2/2), Vite build and Android APK (run #15 succeeded; artifact uploaded).
- [ ] Install the resulting APK on Samsung Galaxy A17; test model rendering, skeletal deformation, idle/walk/run/jump, optional clips, joystick, camera, collision and frame rate.
