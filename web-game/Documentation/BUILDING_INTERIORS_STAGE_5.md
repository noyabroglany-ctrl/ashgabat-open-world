# Building Interiors — Stage 5

## Implemented

- Six enterable building categories: shop, apartment, office, restaurant, mall and hotel.
- Procedural room shells, apartment partitions, room zones, bathroom fixtures, doors, collision bounds and exit-position restoration.
- Six generated GLB furniture packs, one per building category. The CI workflow generates and validates the GLB 2.0 files before the Vite build; the runtime loads them lazily and retains procedural furniture as a fallback.
- Rigged humanoid GLB character template for interior NPCs. NPC instances use independent skeleton clones and Three.js AnimationMixers, with role-specific material tinting. The CI character export currently requests locomotion, jump and idle animation groups.
- NPC dialogue and role interactions, shop demonstration basket/checkout, restaurant menu and seating interactions. No real payment or external commerce is connected.
- Animated 3D elevator cabin, sliding cabin doors and floor landing doors. The controller sequences door closing, cabin travel and door opening; the player rides with the cabin. Office/hotel floors are generated lazily.
- Interior minimap/floor label, quality-aware materials and lighting, DayNight integration and geometry disposal.
- In-game diagnostics for current/average FPS, frame timing, P95 frame time, long frames, JavaScript heap when WebView exposes it, pointer-event dispatch delay and gesture duration. A report can be viewed and copied from the diagnostics panel.

## Automated verification

- Node tests cover the interior generator, GLB asset-pack container generation, NPC clone/animation behavior, elevator state transitions, elevator cabin/door/player integration, interior manager behavior, collision and player floor movement, diagnostics and other game systems.
- GitHub Actions runs the Node test suite, generates and validates the character and interior GLB assets, builds the Vite web bundle, generates the Capacitor Android project, builds the debug APK and uploads the APK artifact.

## Known limitations and required device test

- The generated character template includes the animation groups requested by CI (locomotion, jump and idle). Dedicated talk/lip-sync and seated NPC animation clips are not currently generated; dialogue still works without those optional clips.
- The same rigged character template is cloned for NPCs; NPCs differ by role tint and interaction, not by unique body models.
- JavaScript heap reporting depends on WebView support. Native Android RAM and thermal status are not exposed by the current WebView integration and are reported as unavailable.
- No physical Samsung Galaxy A17 test has been performed from this development environment. FPS under sustained play, touch ergonomics, thermal behavior, memory use, visual correctness and stability must be checked on the phone using `STAGE5_ANDROID_TEST.md`.
- CI success verifies source tests and APK generation; it does not prove the game runs correctly on a physical device.
