# Project status

Last updated: 2026-12-11

## Active milestone: Stage 3 — Ashgabat-inspired district (Three.js)

Status: **Stage 3 source committed and Android debug APK build succeeded in GitHub Actions.** This is the active Three.js implementation, not a Unity Scene.

- Active branch: `web-game-threejs`; Unity source remains preserved and untouched as the legacy implementation.
- Map footprint: 500 × 500 world units/metres, with a 5-by-5 road grid, asphalt avenues, sidewalks, lane markings and instanced crosswalk markings.
- Modular source: `src/world/CityWorld.js` exports `DistrictManager`, `RoadManager`, `BuildingManager`, `EnvironmentManager` and `DayNightController`.
- Environment: approximately 90 procedural building shells across residential, private-house, retail, cafe, mall and civic styles; marble-like finishes, roofs, entrances, window facades and selected columns.
- Park: central green area with paths, fountain, benches, trees and flower details.
- Street environment: instanced tree meshes, street lamps, emissive night bulbs and a limited number of real point lights.
- Day/night: sun direction and intensity, hemisphere light, sky/fog tint, automatic lamp illumination, time presets and time-speed control.
- Player: retained third-person placeholder and Stage 2 mobile joystick, camera drag, jump and run controls. Added building-area collision checks and camera obstruction raycast.
- Android rendering: pixel-ratio cap, no real-time shadow map, instanced tree/road/window meshes, and distance-based facade/roof detail visibility.
- Latest source commit: `059e39d87dca7830fb038b850dd20c269f220a55`.
- GitHub Actions run #8 succeeded: web production build, Capacitor Android project generation, Gradle debug APK build and artifact upload all passed. [Build run #8](https://github.com/noyabroglany-ctrl/ashgabat-open-world/actions/runs/48781261919). Artifact: `ashgabat-open-world-debug-apk`, 3,858,315 bytes (~3.86 MB), expires 2027-03-11.

### Not yet verified / limitations

- No Unity Editor is available here. No Unity `Ashgabat_District_01` Scene, Unity Prefabs, URP asset, baked lighting, LOD Groups or Unity occlusion-culling data were generated.
- This is a procedural Three.js environment, not photogrammetry or detailed imported 3D landmark assets. No accurate real-world street layout is claimed.
- Building interiors, usable doors, traffic lights with signal logic, traffic AI and pedestrian AI are not implemented.
- Collision and camera-obstruction code are committed but still require interactive runtime testing; player movement on every street, door alignment and all building boundaries are not yet certified.
- APK build is verified by CI, but the APK has not been installed or tested on a phone. No Galaxy A17 performance test, 30–60 FPS result or touch-latency result is claimed.
- No texture compression or baked global illumination applies to the current procedural material setup. No reflection-probe system is included.

## Legacy Unity implementation

The Unity 6 / URP source is preserved in the repository but is not the active build path. Its Editor generation, C# compilation, Play Mode, Android build and device tests remain unverified. The old Unity workflow still requires a Unity license secret.

## Verification policy

A committed source scaffold is not a verified playable game. Do not claim a successful web build, APK build, installation, collision test or device performance result without its actual result.
