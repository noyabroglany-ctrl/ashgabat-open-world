# Stage 3 — Living City System

## Architecture and preservation

- Active branch: `web-game-threejs`.
- Runtime remains Three.js, JavaScript, Vite, Capacitor 7 and GitHub Actions.
- Preserves the existing 500 × 500 district, Stage 1 player model/controller, Stage 2 buildings/PBR materials/park/lighting, landscape layout, joystick and camera drag.
- Unity, a new repository, a new map and changes to `main` are not part of this stage.

## Systems added

- `src/ai/NavigationSystem.js`: prebuilt sidewalk loops, route selection helper, building checks and pedestrian-crossing gates.
- `src/ai/NPCController.js`: procedural character meshes and walking/running/idle/waiting/sitting/talking/turning/looking states with procedural limb motion.
- `src/ai/NPCManager.js`: pooled 20-NPC population; LOW/MEDIUM/HIGH activate 7/13/20. Distance culling, per-NPC error isolation and local separation are included.
- `src/traffic/TrafficLightSystem.js`: synchronized 5 × 5 intersection signal groups with north/south green, yellow transition and east/west green phases.
- `src/traffic/VehicleAI.js` and `TrafficManager.js`: pooled car/taxi/bus/truck prototypes following fixed waypoint loops, speed control, signal response, following distance and simple separation.
- `src/vehicles/VehicleController.js`: procedural vehicle models, acceleration, reverse, steering, braking, speed limits, building collision checks and night lighting.
- `src/transport/BusSystem.js`: one bus route, three marked stops, dwell timer and simulated passenger count.
- `src/interactions/InteractionManager.js`: nearest-interaction selection and guarded activation.
- `src/audio/AudioManager.js`: synthesized ambience and engine tone via Web Audio; no external audio assets.
- `src/ui/MiniMap.js` and `VehicleHUD.js`: roads, approximate building blocks, park, bus stops, player/vehicles, interaction prompt and driving HUD.

## Mobile performance

- NPC and vehicle objects are created once and reused as pools.
- Population limits: LOW 7 NPC / 3 vehicles; MEDIUM 13 / 6; HIGH 20 / 9.
- NPCs are hidden beyond roughly 105 world units; distant traffic is deactivated beyond the active simulation radius.
- Existing Stage 2 InstancedMesh city assets, shared materials and quality-based rendering remain active.
- A low sampled FPS on HIGH automatically drops the setting to MEDIUM. This is a basic safeguard, not a device benchmark.

## Functional boundaries

- Player can enter/exit a nearby car/taxi and drive with mobile accelerate, reverse, left, right and brake controls.
- Player can board/exit the bus and observe the city from a bus-follow camera.
- Player can greet nearby NPCs, sit/stand at park benches and open/close one demonstration shop door.
- Bus passenger count is simulated; no individual boarding animation or passenger seating is implemented.
- The demonstration shop door does not open a furnished building interior.
- NPCs are lightweight procedural meshes, not rigged human models. Route selection uses prebuilt loops rather than a full navmesh/A* world planner.
- Traffic logic is a simplified prototype. It does not claim full traffic-law accuracy or realistic driver behaviour.
- Audio is synthesized low-level ambience and engine tone, not realistic recorded city audio.

## Verification

- Automated tests cover route construction/crossing gates, signal phase transitions, vehicle acceleration limits and interaction selection.
- CI must verify `npm test`, Vite production build, Capacitor Android generation, Gradle APK build and artifact upload.
- Physical Samsung Galaxy A17 installation, FPS, touch controls, collision, audio, thermal behaviour and visual quality remain unverified until tested on-device.
