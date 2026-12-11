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
This is a first playable prototype scaffold, not a full city simulation. Buildings and the player are procedural placeholders. No traffic AI, pedestrian AI, detailed landmarks, save system, audio, missions beyond the collectible test, or performance test on a physical device is included yet.
