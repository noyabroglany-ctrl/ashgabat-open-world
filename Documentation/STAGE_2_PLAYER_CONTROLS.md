# Stage 2 — Player, third-person camera and mobile controls

## Included systems

- CharacterController-based movement with camera-relative walking/running, jump impulse, gravity, ground probing, slope limit and step offset.
- Smoothed third-person camera with touch drag, pitch/yaw control, and sphere-cast obstacle avoidance.
- Runtime-generated Player prefab hierarchy: root, CharacterController, Model, Animator, Camera Target and Ground Check.
- Animator Controller parameters: Speed, Grounded and VerticalSpeed; states: Idle, Walk, Run, Jump, Fall and Land.
- Generated placeholder clips that animate the capsule model. These are not production character animations.
- Screen-space joystick, hold-to-run, jump/action buttons, right-side camera drag region, FPS/state HUD and pause/resume panel.
- Editor-generated Player_Test scene with ground, obstacles, a wall, a sloped ramp and stair-like test platforms.

## Generate the Unity assets

Open the project in Unity 6000.0.23f1 and run:

**Tools > Ashgabat Open World > Stage 2 > Create Player Test Scene**

This generates:
- Assets/AshgabatOpenWorld/Prefabs/Player.prefab
- Assets/AshgabatOpenWorld/Animations/PlayerAnimator.controller
- Idle, Walk, Run, Jump, Fall and Land placeholder animation clips
- Assets/AshgabatOpenWorld/Scenes/Player_Test.unity

The generated model is a primitive capsule. Replace the Model child and retarget the Animator Controller when a licensed/owned humanoid model and real animation clips are available.

## Input implementation

This stage uses Unity EventSystem pointer interfaces and the built-in StandaloneInputModule for mobile UI. Keyboard fallback uses the legacy Input Manager axes and Left Shift/Space. The Input System package is not added, so no Input System action asset or package migration is required for this stage.

## Build

After generating the scene, use **Tools > Ashgabat Open World > Stage 2 > Build Android ARM64 APK**. The CI workflow calls the same build entry point and uploads the APK artifact if Unity licensing and the Android toolchain are configured.

## Verification status

The repository integration can create source files but cannot launch the Unity Editor. Therefore Unity package resolution, C# compilation, Animator import, scene generation, Play Mode behavior, Android APK creation and physical-device input latency are not verified here. Do not treat the editor generator source as proof that the generated scene/prefab already exists in Git.

## Known limitations

- Animation clips are small vertical-position curves, not skeletal locomotion animations.
- Action button currently logs a placeholder interaction event.
- The stair test pieces are collision/step-up test geometry, not a complete staircase mesh.
- The camera collision mask defaults to all layers; verify tight indoor spaces and layer exclusions during Unity Play Mode.
- Performance target remains 30–60 FPS, subject to actual profiling on Android hardware.
