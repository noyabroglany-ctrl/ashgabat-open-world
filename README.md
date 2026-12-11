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

