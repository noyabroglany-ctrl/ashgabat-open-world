# Ashgabat Open World

An original mobile 3D open-world prototype set in an Ashgabat-inspired city.

## Active implementation

The active Android implementation is now in **`web-game/`**, using Three.js, Vite and Capacitor. Unity source remains in the repository as a preserved legacy implementation; it is not required for the new web/Android build.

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

## Current prototype features

- Procedural Ashgabat-inspired placeholder city district.
- Third-person player placeholder.
- Mobile joystick, camera drag, jump and run controls.
- Five collectible markers and a simple objective.

## Verification

See `PROJECT_STATUS.md`, `TODO.md` and `CHANGELOG.md`. The first CI attempt failed because setup-node was configured to cache a package-lock file that did not exist. That cache setting has been removed; the corrected Android workflow is being checked. Do not treat the APK as available until the workflow uploads it and the artifact is confirmed.

## Legacy Unity implementation

The original Unity 6 / URP source and its documentation remain preserved in `Assets/`, `Packages/` and `ProjectSettings/`. It is no longer the active build route.
