import missionRules, { MISSION_STEPS } from "./rules.mjs";

const kernel = window.GAKernel(missionRules);
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get("seed")) || 1;

const elements = {
  objectiveTitle: document.getElementById("objective-title"),
  objectiveDescription: document.getElementById("objective-description"),
  feedback: document.getElementById("feedback"),
  progressValue: document.getElementById("progress-value"),
  turnCounter: document.getElementById("turn-counter"),
  playerMarker: document.getElementById("player-marker"),
  completeNote: document.getElementById("complete-note"),
  landmark: document.getElementById("landmark"),
  resident: document.getElementById("resident"),
  building: document.getElementById("building")
};

const worldActions = [
  { id: "reach-landmark", element: elements.landmark },
  { id: "speak-to-resident", element: elements.resident },
  { id: "enter-building", element: elements.building }
];

function activateWorldAction(element) {
  const actionId = element.dataset.gaAction;
  if (actionId) window.__GA__.step(actionId);
}

for (const { element } of worldActions) {
  element.addEventListener("click", () => activateWorldAction(element));
  element.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    activateWorldAction(element);
  });
}

function render() {
  const state = kernel.S;
  const current = MISSION_STEPS[state.stage];
  const complete = !current;

  elements.objectiveTitle.textContent = complete ? "Mission complete" : current.title;
  elements.objectiveDescription.textContent = complete
    ? "All three mission objectives are complete."
    : current.description;
  elements.feedback.textContent = state.feedback;
  elements.progressValue.textContent = state.stage + " / " + MISSION_STEPS.length;
  elements.turnCounter.textContent = "Turn " + state.turn;

  const positions = [150, 500, 870];
  elements.playerMarker.setAttribute(
    "transform",
    "translate(" + positions[Math.min(state.stage, 2)] + " 410)"
  );
  elements.completeNote.setAttribute("visibility", complete ? "visible" : "hidden");

  const available = kernel.api.legalActions().filter((action) => !action.idle);
  for (const { id, element } of worldActions) {
    const action = available.find((item) => item.id === id);
    if (action) {
      element.dataset.gaAction = action.id;
      element.setAttribute("aria-label", action.label);
      element.setAttribute("aria-disabled", "false");
      element.classList.add("available");
    } else {
      delete element.dataset.gaAction;
      element.setAttribute("aria-disabled", "true");
      element.classList.remove("available");
    }
    element.classList.toggle("completed", state.completed.includes(id));
  }
}

kernel.on(() => render());
kernel.api.reset(seed);
window.__GA__ = kernel.api;
render();

// Advance the declared idle time action only during active play; pause and ready stay still.
window.setInterval(() => {
  if (document.documentElement.dataset.gaState !== "playing") return;
  if (window.__GA__.status() !== "playing") return;
  if (window.__GA__.legalActions().some((action) => action.id === "wait" && action.idle)) {
    window.__GA__.step("wait");
  }
}, 500);
