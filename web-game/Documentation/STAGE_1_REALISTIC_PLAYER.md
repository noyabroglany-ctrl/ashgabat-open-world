# Stage 1 — Realistic player model and skeletal animation

## Scope

This stage replaces the capsule placeholder with a rigged human GLB while retaining the current Three.js + Vite + Capacitor architecture, procedural district, joystick, camera drag, collision checks, jump physics and run button.

## Asset pipeline

- Ara 3D Gen CLI is pinned to version 0.9.0 in GitHub Actions.
- The pipeline exports **The Adventurer** at medium detail with the locomotion and jump groups plus the explicit idle clip.
- The GLB is generated into the build workspace and copied to public/assets/characters/player.glb; it is not checked into Git.
- verify-character-glb.mjs checks the GLB 2.0 header, file length, skin/skeleton data, and the presence of idle, walk, run and jump clips before Vite runs.
- The source repository includes the asset license record in ASSET_LICENSES.md.

## Runtime

- PlayerModel.js loads the local GLB through Three.js GLTFLoader.
- The model is scaled to a consistent 1.82 m target height.
- PlayerAnimationController.js uses the real clips found in the GLB, AnimationMixer, looping for locomotion, one-shot actions for transient clips and 0.18 s cross-fades.
- AnimationClipMap.js resolves clip names without inventing missing clips. Fall, land, turn and stop are optional; if the export has no such clip, the controller does not pretend it exists.
- PlayerController.js owns movement/vertical physics and sends animation states to the model.
- If loading or GLB validation fails, the capsule placeholder remains visible.

## Android

- The Android activity is patched to screenOrientation="landscape" after Capacitor generates the native wrapper.
- A portrait warning is shown in browser previews.
- Repeated city geometry and the existing pixel-ratio cap remain unchanged.

## Verification boundary

Automated checks cover animation-name mapping, GLB container integrity, skeleton/animation presence, Vite production bundling and the Android debug build in GitHub Actions. These checks do not replace installation and runtime testing on a physical Galaxy A17. The phone test must confirm model rendering, touch input, animation transitions, collision and frame rate.
