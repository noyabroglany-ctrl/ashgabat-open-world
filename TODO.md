# TODO

## Stage 1 — project foundation

- [x] Unity 6 project structure and URP package manifest.
- [x] Android ARM64 build editor tooling and CI workflow.
- [ ] Verify Unity package resolution and compile.

## Stage 2 — player, camera and mobile controls

- [x] Add PlayerController and CharacterController movement source.
- [x] Add gravity, jump, ground probe, slope and step configuration.
- [x] Add third-person follow camera, touch look, smoothing and collision avoidance.
- [x] Add joystick, jump/run/action touch controls.
- [x] Add Animator Controller/placeholder clip generation.
- [x] Add FPS/state HUD and pause/resume UI.
- [x] Add Player_Test scene generator and Android build entry point.
- [x] Add UGUI package dependency for the generated mobile interface.
- [ ] Run Stage 2 scene generator in Unity Editor.
- [ ] Inspect Player prefab and all serialized references.
- [ ] Verify C# compilation and resolve all warnings/errors.
- [ ] Test idle/walk/run/jump/fall/land transitions in Play Mode.
- [ ] Test ground, slope, obstacle, wall and stair movement.
- [ ] Test simultaneous joystick + camera touch and button routing on Android.
- [ ] Diagnose failed GitHub Actions Unity build and obtain a successful APK artifact.
- [ ] Install and profile on a physical Android device.

## Later stages — not started

- [ ] Ashgabat-inspired district.
- [ ] Vehicles and traffic.
- [ ] Pedestrian/NPC behavior.
- [ ] Missions, save/load and expanded UI.
- [ ] Mobile profiling and quality tiers.
