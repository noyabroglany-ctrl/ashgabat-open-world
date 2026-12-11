# Ashgabat Open World

An original Android 3D open-world prototype set in an Ashgabat-inspired city.

## Active implementation

The active Android implementation is in `web-game/`, using Three.js, Vite and Capacitor 7. Unity source remains preserved in the repository as a legacy implementation and is not the active build path.

## Stage 3 environment

- 500 × 500 procedural Ashgabat-inspired district.
- Road grid, sidewalks, lane markings and crosswalks.
- Varied marble-style residential, shop, cafe, mall and civic building shells.
- Park with paths, fountain, trees, benches and flowers.
- Day/night cycle with adjustable time progression and automatic street-lamp glow.
- Existing third-person placeholder and mobile touch controls retained.
- Basic building collision and camera obstruction handling.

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

See `PROJECT_STATUS.md`, `TODO.md` and `CHANGELOG.md`. The Stage 3 source is committed. GitHub Actions run #8 successfully built and uploaded the Android debug APK; physical-device tests must still be completed. Do not assume 30–60 FPS or verified collision behavior without testing on a device.

The current environment uses procedural Three.js geometry and materials, not detailed imported landmark models. It does not yet include building interiors, functioning traffic signals, vehicles, pedestrian AI, baked GI, Unity Scenes/Prefabs or Unity LOD Groups. The Unity 6 / URP source remains preserved but inactive.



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
