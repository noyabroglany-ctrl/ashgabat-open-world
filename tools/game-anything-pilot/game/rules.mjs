export const MISSION_STEPS = Object.freeze([
  {
    id: "reach-landmark",
    title: "Reach the landmark",
    description: "Move to the marked landmark to begin the mission.",
    feedback: "Landmark reached. The resident is now available."
  },
  {
    id: "speak-to-resident",
    title: "Speak with the resident",
    description: "Talk to the resident and receive the next objective.",
    feedback: "Conversation completed. The building entrance is now available."
  },
  {
    id: "enter-building",
    title: "Enter the building",
    description: "Enter the marked building to complete this test mission.",
    feedback: "Mission complete. All three objectives were completed."
  }
]);

function safeSeed(seed) {
  const value = Number(seed);
  return Number.isSafeInteger(value) && value > 0 ? value >>> 0 || 1 : 1;
}

export const missionRules = Object.freeze({
  init(seed) {
    return {
      stage: 0,
      completed: [],
      idleTicks: 0,
      lastAction: "reset",
      feedback: "Mission ready. Start the run to begin.",
      seed: safeSeed(seed)
    };
  },

  actions(state) {
    const actions = [];
    if (state.stage < MISSION_STEPS.length) {
      const step = MISSION_STEPS[state.stage];
      actions.push({
        id: step.id,
        type: step.id,
        label: step.title
      });
    }
    actions.push({
      id: "wait",
      type: "wait",
      label: "Wait",
      idle: true,
      input: { kind: "time", everyMs: 500 }
    });
    return actions;
  },

  apply(state, action, tools) {
    if (action.id === "wait") {
      state.idleTicks += 1;
      state.lastAction = "wait";
      return;
    }

    const expected = MISSION_STEPS[state.stage];
    if (!expected || action.id !== expected.id) return;

    state.completed.push(expected.id);
    state.stage += 1;
    state.lastAction = expected.id;
    state.feedback = expected.feedback;
    tools?.log?.(expected.feedback, "success");
  },

  status(state) {
    return state.stage >= MISSION_STEPS.length ? "won" : "playing";
  },

  progress(state) {
    return Math.max(0, Math.min(1, state.stage / MISSION_STEPS.length));
  },

  phase(state) {
    return MISSION_STEPS[state.stage]?.id ?? "complete";
  }
});

export default missionRules;
