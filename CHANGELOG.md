# Changelog

## 2026-12-11 — Three.js mobile prototype

- Started the Unity-free active implementation in `web-game/` on branch `web-game-threejs`.
- Added Three.js/Vite client with a procedural Ashgabat-inspired test district, player placeholder, mobile joystick, camera drag, jump/run and collectible objective.
- Added Capacitor Android configuration and GitHub Actions workflow for an unsigned debug APK.
- First CI attempt exposed a missing npm lockfile cache-path issue; removed that cache configuration. Corrected workflow is under validation.
- No APK or physical-device test is confirmed yet.

## 2026-12-11 — Legacy Unity Stage 2 source

- Added CharacterController player movement, third-person camera, mobile controls, HUD/pause and Editor scene generator.
- Unity Editor generation, compilation, Play Mode, Android build and physical-device tests remain pending.
