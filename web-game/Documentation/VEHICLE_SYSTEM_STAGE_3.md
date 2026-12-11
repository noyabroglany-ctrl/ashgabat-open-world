# Vehicle System — Stage 3

## Scope
Three.js vehicle movement and Android touch controls, implemented on `web-game-threejs`. The system preserves the existing player, district, traffic-light, traffic-route, bus, HUD and camera foundations.

## Modules
- `VehicleConfig.js`: per-class mass, speed, acceleration, braking, steering, wheelbase and suspension parameters.
- `VehiclePhysics.js`: fixed 60 Hz substep integration with bounded catch-up, signed forward/reverse velocity, steering, drag and wheel/suspension response.
- `VehicleCollision.js`: district/bounds rollback and lightweight vehicle separation.
- `VehicleController.js`: compatibility facade for existing traffic and interaction code.
- `VehicleInput.js`: pointer/touch hold controls with pointer capture and release cleanup.
- `VehicleCamera.js`: smoothed third-person follow, speed-based distance, collision raycast and camera presets.
- `VehicleAudio.js`: optional Web Audio engine tone and horn; no external audio files are required.
- `VehicleManager.js`: vehicle registration and enter/exit ownership.

## Integration
TrafficManager continues to own route-following AI and traffic-light behavior. Player entry/exit uses the existing interaction flow. The player controller and pedestrian joystick are not replaced. Vehicle HUD displays km/h, gear state and camera preset. AI vehicles use simplified movement rather than a heavyweight rigid-body simulation.

## Verification limits
Automated Node tests and the Vite production build run in GitHub Actions. These do not prove touch behavior, steering feel, collision quality, audio latency or frame rate on a physical Android device. No Samsung Galaxy A17 runtime result is claimed until the APK is installed and tested there.
