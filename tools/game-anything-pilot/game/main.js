import missionRules, { MISSION_STEPS } from "./rules.mjs";

const kernel = window.GAKernel(missionRules);
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get("seed")) || 1;

const elements = {
  actions: document.getElementById("actions"),
  objectiveTitle: document.getElementById("objective-title"),
  objectiveDescription: document.getElementById("objective-description"),
  feedback: document.getElementById("feedback"),
  progressValue: document.getElementById("progress-value"),
  turnCounter: document.getElementById("turn-counter"),
  playerMarker: document.getElementById("player-marker"),
  landmark: document.querySelector(".landmark"),
  resident: document.querySelector(".resident"),
  building: document.querySelector(".building")
};

function render() {
  const state = kernel.S;
  const current = MISSION_STEPS[state.stage];
  const complete = !current;

  elements.objectiveTitle.textContent = complete ? "Mission complete" : current.title;
  elements.objectiveDescription.textContent = complete
    ? "The isolated mission sequence has reached its terminal state."
    : current.description;
  elements.feedback.textContent = state.feedback;
  elements.progressValue.textContent = state.stage + " / " + MISSION_STEPS.length;
  elements.turnCounter.textContent = "Turn " + state.turn;

  elements.landmark.classList.toggle("completed", state.completed.includes("reach-landmark"));
  elements.resident.classList.toggle("completed", state.completed.includes("speak-to-resident"));
  elements.building.classList.toggle("completed", state.completed.includes("enter-building"));

  const positions = ["8%", "50%", "88%"];
  elements.playerMarker.style.left = positions[Math.min(state.stage, 2)];
  elements.playerMarker.classList.toggle("finished", complete);

  elements.actions.replaceChildren();
  const actions = window.__GA__?.legalActions?.() ?? [];
  for (const action of actions) {
    if (action.idle) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mission-action";
    button.dataset.gaAction = action.id;
    button.textContent = action.label;
    button.addEventListener("click", () => window.__GA__.step(action.id));
    elements.actions.append(button);
  }

  if (complete) {
    const note = document.createElement("p");
    note.className = "complete-note";
    note.textContent = "Verified mission sequence: 3 of 3 objectives.";
    elements.actions.append(note);
  }
}

kernel.on(() => render());
kernel.api.reset(seed);
window.__GA__ = kernel.api;
render();

// Game-Anything's declared idle time input must advance the serializable state.
// The turn counter makes this progression observable to both the player and verifier.
window.setInterval(() => {
  if (document.documentElement.dataset.gaState !== "playing") return;
  if (window.__GA__.status() !== "playing") return;
  if (window.__GA__.legalActions().some((action) => action.id === "wait" && action.idle)) {
    window.__GA__.step("wait");
  }
}, 500);
