# Project status

Last updated: 2026-12-11

## Active milestone: Three.js mobile prototype

Status: **Source scaffold committed on branch `web-game-threejs`; Android CI validation in progress.**

- Active stack: Three.js + Vite + Capacitor 7.
- Added `web-game/` with a procedural city test district, third-person placeholder player, touch joystick, drag camera, jump/run buttons and five-collectible objective.
- Added `.github/workflows/web-android-apk.yml` to build the web client and generate an Android debug APK without Unity licensing.
- First workflow run failed at setup-node because npm cache configuration referenced a missing lockfile. The cache configuration was removed in commit `9d5973c0e77c11869c2355ebaeb3138731147582`.
- Corrected workflow run: [GitHub Actions run](https://github.com/noyabroglany-ctrl/ashgabat-open-world/actions/runs/48778196632). Status must be refreshed before claiming success.
- No successful Android build, APK artifact or physical-device test is confirmed yet.

### Known limitations

- Buildings and player are procedural placeholders, not detailed assets.
- No real-world accurate Ashgabat map or landmark models.
- No vehicles, traffic AI, pedestrian AI, full mission system, save system or audio yet.
- Touch controls and performance have not been tested on the target Android device.

## Legacy Unity implementation

The Unity 6 / URP source is preserved in the repository but is no longer the active build path. Its Stage 2 source and Editor generator were committed previously. Unity Editor generation, C# compilation, Play Mode, Android build and device tests remain unverified. The old Unity workflow still requires a Unity license secret.

## Verification policy

A committed source scaffold is not a verified playable game. Do not claim a successful web build, APK build, installation or device test without its actual result.
