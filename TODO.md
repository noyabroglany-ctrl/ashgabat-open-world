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

- [ ] Missions, quests, progress save/load, money/trading and multiplayer.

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


## Stage 2 — city visual upgrade

- [x] Preserve the 500 × 500 city footprint, road grid, central park and Stage 1 player integration.
- [x] Add shared PBR materials with generated base-colour, normal, roughness and AO maps.
- [x] Add differentiated residential, civic, retail, cafe, mall, office, parking and private-house variants.
- [x] Add windows, balcony details, doors, facade trims and night window lighting.
- [x] Add original Ashgabat-inspired landmark tower, monumental arch and fountain details.
- [x] Add asphalt/road markings, crosswalks, curbs, bus shelters, road signs and static signal props.
- [x] Add instanced vegetation, street furniture and LOW/MEDIUM/HIGH graphics presets.
- [x] Verify automated tests, Vite production build and Android APK build in GitHub Actions (run #18 succeeded).
- [ ] Install on Samsung Galaxy A17; inspect visual quality, shadows, frame rate, touch controls, player collision and day/night transitions.


## Stage 3 — living city systems

- [x] Add pooled procedural pedestrian NPCs with state-based movement and animation.
- [x] Add sidewalk route loops, building checks, pedestrian crossing waits and local NPC separation.
- [x] Add pooled car, taxi, bus and truck prototypes with waypoint traffic AI.
- [x] Add synchronized traffic-light phases and vehicle stop/green response.
- [x] Add vehicle following distance, acceleration, braking, steering and basic collision response.
- [x] Add one bus route, three marked stops, dwell behaviour and passenger-mode camera.
- [x] Add player enter/drive/exit flow and mobile vehicle controls.
- [x] Add NPC talk, bench sit/stand, shop-door toggle and interaction prompt.
- [x] Add mini-map, player/location/time/FPS HUD and vehicle speed display.
- [x] Add generated Web Audio ambience/engine tone; no external audio assets.
- [x] Add LOW/MEDIUM/HIGH NPC and traffic population limits plus basic FPS fallback.
- [ ] Verify Stage 3 tests, Vite build and Android APK in GitHub Actions.
- [ ] Install on Samsung Galaxy A17 and test driving, bus boarding, crossings, collision, controls, audio and performance.
- [ ] Improve full navigation graph, real building interiors, bus passenger animation and richer audio only after device testing.

## Stage 3 scope exclusions

- [ ] Missions, quests, progress saving/loading, money/trading and multiplayer remain out of scope.


## Vehicle System Stage 3 follow-up
- [ ] Verify vehicle controls and safe enter/exit on Android device.
- [ ] Tune per-vehicle handling using real gameplay feedback.
- [ ] Validate vehicle-to-building and vehicle-to-vehicle collision in the running game.


## Stage 5 — building interiors and interaction

- [x] Select six real procedural building records by building category.
- [x] Add lazy procedural interior generation for shop, apartment, office, restaurant, mall and hotel.
- [x] Add apartment room partitions, bathroom furniture and interior collision.
- [x] Add reusable furniture and more accurate furniture collision bounds.
- [x] Add procedural shopkeeper, restaurant worker/customer, office staff and hotel receptionist figures.
- [x] Add demonstration shop product selection, basket and checkout total; no real payments.
- [x] Add restaurant menu and seat interactions.
- [x] Add office/hotel elevator with lazy generation and up to three usable floors.
- [x] Fix player coordinate clamp and floor-aware jump/landing inside streamed interiors.
- [x] Gate building exit behind the entrance door interaction and restore the outdoor player state.
- [x] Keep minimap visible and render an indoor floor plan.
- [x] Apply graphics quality and DayNight settings to loaded interior floors.
- [x] Add automated tests for category selection, lazy floor loading, exit gating, movement bounds, floor jumping, apartment partitions, NPCs and indoor minimap.
- [ ] Install on Samsung Galaxy A17 and test touch interactions, collision, floor switching, memory disposal and sustained performance.


## Stage 5 final engineering pass

- [x] 5A — load the CI-generated rigged player GLB as an NPC template; clone each NPC skeleton independently; attach per-NPC AnimationMixer; keep procedural fallback.
- [x] 5B — animate elevator doors and cabin; carry player during travel; switch floor only after arrival; test invalid/overlapping requests.
- [x] 5C — generate six distinct GLB furnishing packs in GitHub Actions; lazy-load them into interiors; retain procedural furniture fallback.
- [x] 5D — add in-game performance report for FPS, frame time, P95, long frames, optional JS heap and pointer event dispatch timing.
- [x] 5E — verify 48/48 automated tests, GLB generation, Vite, Capacitor, Gradle APK and artifact upload in GitHub Actions run #55.
- [ ] Install the APK on Samsung Galaxy A17 and inspect all six interiors, NPC loading, elevator travel, collisions and UI.
- [ ] Run the game continuously for 10–15 minutes and record the TEST panel output. Device thermals/native RAM are not currently exposed by the WebView diagnostics.
