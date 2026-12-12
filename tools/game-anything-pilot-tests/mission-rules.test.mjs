import test from "node:test";
import assert from "node:assert/strict";
import missionRules, { MISSION_STEPS } from "../game-anything-pilot/game/rules.mjs";

function createState(seed = 41) {
  return { seed, turn: 0, log: [], ...missionRules.init(seed) };
}

function take(state, id) {
  const action = missionRules.actions(state).find((item) => item.id === id);
  assert.ok(action, "expected action must be legal: " + id);
  missionRules.apply(state, action, { log() {} });
  state.turn += 1;
}

test("mission objectives must be completed in the declared order", () => {
  const state = createState();
  assert.equal(missionRules.status(state), "playing");
  take(state, "reach-landmark");
  assert.equal(state.stage, 1);
  take(state, "speak-to-resident");
  assert.equal(state.stage, 2);
  take(state, "enter-building");
  assert.equal(missionRules.status(state), "won");
  assert.deepEqual(state.completed, MISSION_STEPS.map((step) => step.id));
  assert.equal(missionRules.progress(state), 1);
});

test("the same seed and action sequence produce identical state", () => {
  const first = createState(2026);
  const second = createState(2026);
  for (const id of MISSION_STEPS.map((step) => step.id)) {
    take(first, id);
    take(second, id);
  }
  assert.deepEqual(first, second);
});

test("wait is declared as a timed idle input and changes serializable state", () => {
  const state = createState();
  const wait = missionRules.actions(state).find((item) => item.id === "wait");
  assert.equal(wait.idle, true);
  assert.deepEqual(wait.input, { kind: "time", everyMs: 500 });
  const before = JSON.stringify(state);
  take(state, "wait");
  assert.notEqual(JSON.stringify(state), before);
  assert.equal(state.stage, 0);
  assert.equal(state.idleTicks, 1);
  assert.equal(state.lastAction, "wait");
});

test("waiting changes observable state without advancing the mission", () => {
  const state = createState();
  take(state, "wait");
  assert.equal(state.stage, 0);
  assert.equal(state.idleTicks, 1);
  assert.equal(state.lastAction, "wait");
});

test("reset state starts with no completed objectives", () => {
  const state = createState();
  take(state, "reach-landmark");
  const reset = createState(7);
  assert.equal(reset.stage, 0);
  assert.deepEqual(reset.completed, []);
  assert.equal(reset.seed, 7);
});
