# Stage 5 — Android device verification

Status: automated CI verification passed; physical-device verification is pending.

Build: GitHub Actions run #55
https://github.com/noyabroglany-ctrl/ashgabat-open-world/actions/runs/48828593093

Artifact: ashgabat-open-world-debug-apk (artifact ID 16547341080). Download the artifact ZIP from the run page and extract app-debug.apk.

## Test sequence

1. Install the debug APK on the Samsung Galaxy A17 and launch in landscape orientation.
2. Select LOW graphics first. Confirm the city loads and movement, camera drag, jump and run controls respond.
3. Enter each available building category: shop, apartment, office, restaurant, mall and hotel. Confirm the GLB furnishing pack appears. If it does not load, check that procedural furniture fallback remains visible.
4. Check NPCs. Confirm the rigged character models load independently and that dialogue interactions open. Dedicated lip-sync and sit/talk skeletal clips are not part of this asset set.
5. In office and hotel interiors, call the lift, choose another floor, confirm doors close, cabin travels, doors open and the player arrives on the selected floor. Check both upward and downward travel.
6. Test opening the entrance door and exiting the building. Confirm the outdoor position and controls are restored.
7. Tap TEST and run the game continuously for 10–15 minutes. Record current/average FPS, average/P95 frame time, long-frame count, elapsed time and JavaScript heap if available.
8. Repeat briefly with MEDIUM and HIGH graphics. Note any visual glitches, crashes, stuck controls or missing furniture.

## Diagnostic limitations

- JavaScript heap values depend on whether the Android WebView exposes performance.memory; null means unavailable.
- Pointer dispatch delay measures event delivery into JavaScript, not end-to-end touch-to-photon latency.
- Native Android RAM and thermal status are not exposed by the current WebView bridge and are reported as unavailable.
- CI success proves the automated build and source tests, not physical-device runtime quality.
