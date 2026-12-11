# Project status

Last updated: 2026-12-11

## Current milestone: Phase 1 — project foundation

Status: **Scaffold committed; Unity-side verification pending.**

### Confirmed

- GitHub repository: https://github.com/noyabroglany-ctrl/ashgabat-open-world
- Repository was empty before initialization.
- Unity editor baseline pinned to 6000.0.23f1.
- URP package dependency pinned to 17.0.3.
- Android build tool configures ARM64 + IL2CPP + APK.
- GitHub Actions workflow and build documentation are present.
- An Editor menu tool generates the temporary bootstrap scene.

### Not yet verified

- Unity Package Manager resolution.
- Unity C# compilation.
- URP asset creation in the selected Unity patch.
- Bootstrap scene generation inside Unity.
- Android APK build in GitHub Actions.
- APK installation and runtime behavior on a physical Android device.

### Not implemented

Player movement/touch controls, third-person camera, Ashgabat district content, vehicles, NPCs, missions, menus, save/load, and performance profiling.

## Verification policy

Never mark a build or test successful without its actual Unity or GitHub Actions result. A committed workflow is not proof that an APK exists.
