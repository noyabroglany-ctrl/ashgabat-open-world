# Game-Anything pilot — Ashgabat mission slice

This is an isolated browser QA experiment. It is not the production Three.js city and does not modify the Android game.

## What it tests

- Three deterministic mission steps: reach a landmark, speak with a resident, enter a building.
- Game-Anything v1 browser API, seeded reset, legal actions, synchronous state transitions, snapshots and restore (provided by the pinned Game-Anything kernel).
- Start, pause, resume and restart controls through the Game-Anything browser verifier.
- A small Node test suite for mission ordering, deterministic replay, idle state and reset.

The pilot explicitly sets `claims.knowledge` and `claims.agents` to false. It does not claim an AI training environment, reinforcement-learning support, or compatibility with the full Ashgabat 3D world.

## Pinned harness

- Repository: https://github.com/HKUDS/Game-Anything
- Commit: `3ea5ffcea0e3a1b1c567d452efad6d3ba6def7cc`
- License: MIT (the workflow checks out the upstream source and generates the shared browser kernel from that pinned checkout).

## Run in GitHub Actions

The `Game-Anything isolated pilot` workflow runs on this branch when files in this directory or its workflow change. It installs the pinned CLI, records `ga doctor`, runs the Node tests, generates the matching browser kernel and runs the Game-Anything launch, render, real-input, controls, determinism, restart, readability, onboarding and world verification suites. Reports are uploaded as a workflow artifact.

## Run locally

Requirements: Node.js 20.10+ and a working Chromium installation.

1. Clone Game-Anything and check out the pinned commit above.
2. Run `npm ci` in the Game-Anything checkout.
3. From the Ashgabat repository root, run:

```sh
node --test tools/game-anything-pilot-tests/mission-rules.test.mjs
node /path/to/Game-Anything/harness/agent-api/js/build-browser-kernel.mjs --write tools/game-anything-pilot
node /path/to/Game-Anything/harness/cli/ga.mjs doctor
node /path/to/Game-Anything/harness/cli/ga.mjs verify tools/game-anything-pilot --only launch,render,input,controls,determinism,restart,readability,onboarding,world
```

No production source, Android package, or live-game API is changed by this pilot.
