# Game-Anything Pilot — Design

Date: 2026-12-12
Status: Proposal for owner review
Repository: `noyabroglany-ctrl/ashgabat-open-world`
Pilot branch: `game-anything-pilot`
Base branch: `web-game-threejs`

## Goal

Evaluate HKUDS/Game-Anything as an optional development and verification tool for Ashgabat Open World without changing the shipping Three.js game or its Android build.

## Findings that constrain the design

- The active game is a real-time Three.js/Vite/Capacitor application.
- Game-Anything's browser verifier expects a synchronous `window.__GA__` v1 contract: seeded reset, serializable state, legal actions, synchronous step, status, progress and snapshot/restore.
- The current game does not expose that contract. Its live player movement, traffic and NPC simulation are continuous-time systems, so they must not be falsely represented as deterministic turn-based rules.
- The current mission layer is modular (`MissionManager`, `MissionController`, `MissionRegistry`) but is coupled to the live world and UI.
- Game-Anything's mod workflow explicitly excludes browser games; the pilot therefore uses its browser-game harness, not the mod generator.

## Proposed pilot

Create an isolated Game-Anything package under `tools/game-anything-pilot/`. It will be a small, original browser-based mission-progression test slice inspired by the Ashgabat game's existing mission concepts (reach a landmark, speak with a resident, enter a building). It will not import or duplicate the live 3D scene, and it will not be represented as the actual open-world game.

The pilot will test whether Game-Anything can:
1. install and resolve its local CLI in an isolated workspace;
2. run `ga doctor` and report the available browser/runtime prerequisites;
3. build and launch a small browser game with the required Game API;
4. verify deterministic mission transitions, real input, restart and visible outcomes;
5. produce a machine-readable verification report.

Agent-training claims will remain disabled in the first pilot unless the package also supplies the complete task/environment, held-out seeds, verifier and baseline evidence required by Game-Anything. We will not claim reinforcement-learning support from a basic browser verification pass.

## Isolation and safety boundaries

- Do not edit `web-game/src/**`, `web-game/package.json`, the existing Android workflow, or the current gameplay.
- Do not modify `main` or `web-game-threejs`.
- Keep all new files under `tools/game-anything-pilot/` plus a dedicated workflow file scoped only to that path.
- Pin the Game-Anything source to a reviewed commit or release; do not run unreviewed local policy files.
- Do not add any secrets, account credentials or third-party assets.
- A successful pilot is not permission to merge an adapter into the real game. That would require a separate design and approval.

## Approaches considered

1. **Install-only smoke test:** lowest risk, but proves only that the CLI installs; it says little about game compatibility.
2. **Isolated mission-progression browser slice (recommended):** tests the harness end-to-end while leaving the real game untouched; does not validate the 3D world itself.
3. **Direct adapter in the live game:** could test real rendering and controls, but requires adding the Game API and test-only action surface to production code; too invasive for a first experiment.

## Acceptance criteria

- The pilot is isolated on `game-anything-pilot`.
- The live game source and existing APK workflow are unchanged.
- CLI installation and `ga doctor` results are recorded.
- The pilot package's applicable verification suites run and their actual results are retained.
- Any missing browser, rendering, interaction or review evidence is reported as pending/not verified, not passed.
- A clear recommendation is produced: keep as a separate QA tool, design a future live-game adapter, or discontinue.

## Known limitations

- This pilot tests a small mission-flow example, not the full Ashgabat 3D world.
- It does not prove Android WebView compatibility or Galaxy A17 performance.
- It does not prove that AI agents can master the real open-world game.
- No changes are proposed to the live game until the pilot has been reviewed and its results support a separate integration decision.
