function clone(value) {
  return globalThis.structuredClone
    ? globalThis.structuredClone(value)
    : JSON.parse(JSON.stringify(value));
}

function normalizeSeed(value) {
  const seed = Number(value);
  return Number.isSafeInteger(seed) && seed > 0 ? seed >>> 0 || 1 : 1;
}

export function createGameAnythingBridge({
  player,
  missionController,
  economy,
  playerProfile,
  interactions
}) {
  if (!player?.position || typeof player.position.set !== 'function'
    || !missionController?.manager || typeof missionController.snapshot !== 'function'
    || typeof missionController.restore !== 'function'
    || typeof economy?.snapshot !== 'function' || typeof economy?.restore !== 'function'
    || typeof playerProfile?.snapshot !== 'function' || typeof playerProfile?.restore !== 'function'
    || !interactions || typeof interactions.activate !== 'function') {
    throw new TypeError('Game-Anything bridge requires the live game systems.');
  }

  const manager = missionController.manager;
  let seed = 1;
  let turn = 0;
  let idleTicks = 0;
  let lastAction = 'ready';

  function capture() {
    return {
      version: 1,
      seed,
      turn,
      idleTicks,
      lastAction,
      player: {
        x: player.position.x,
        y: player.position.y,
        z: player.position.z
      },
      mission: clone(missionController.snapshot()),
      economy: clone(economy.snapshot()),
      profile: clone(playerProfile.snapshot())
    };
  }

  const initial = capture();

  function validSnapshot(value) {
    return Boolean(value && value.version === 1
      && Number.isSafeInteger(value.seed) && value.seed > 0
      && Number.isSafeInteger(value.turn) && value.turn >= 0
      && Number.isSafeInteger(value.idleTicks) && value.idleTicks >= 0
      && typeof value.lastAction === 'string'
      && value.player && Number.isFinite(value.player.x)
      && Number.isFinite(value.player.y) && Number.isFinite(value.player.z)
      && value.mission && typeof value.mission === 'object'
      && value.economy && typeof value.economy === 'object'
      && value.profile && typeof value.profile === 'object');
  }

  function applySnapshot(value) {
    if (!validSnapshot(value)) return false;
    const previous = capture();
    try {
      const missionOk = missionController.restore(clone(value.mission));
      const economyOk = economy.restore(clone(value.economy));
      const profileOk = playerProfile.restore(clone(value.profile));
      if (!missionOk || !economyOk || !profileOk) throw new Error('Snapshot restore rejected.');
      player.position.set(value.player.x, value.player.y, value.player.z);
      seed = value.seed;
      turn = value.turn;
      idleTicks = value.idleTicks;
      lastAction = value.lastAction;
      return true;
    } catch {
      try { missionController.restore(clone(previous.mission)); } catch {}
      try { economy.restore(clone(previous.economy)); } catch {}
      try { playerProfile.restore(clone(previous.profile)); } catch {}
      player.position.set(previous.player.x, previous.player.y, previous.player.z);
      seed = previous.seed;
      turn = previous.turn;
      idleTicks = previous.idleTicks;
      lastAction = previous.lastAction;
      return false;
    }
  }

  function storyDefinitions() {
    return (manager.definitions ?? []).filter((mission) => !mission.sideQuest);
  }

  function status() {
    const stories = storyDefinitions();
    return stories.length > 0 && stories.every((mission) => manager.states[mission.id] === 'Completed')
      ? 'won'
      : 'playing';
  }

  function progress() {
    const stories = storyDefinitions();
    if (!stories.length) return 0;
    const completed = stories.filter((mission) => manager.states[mission.id] === 'Completed').length;
    return completed / stories.length;
  }

  function phase() {
    if (status() === 'won') return 'complete';
    const current = manager.status?.();
    const objective = current?.objectives?.find((item) => !item.complete);
    return objective?.type ?? current?.id ?? manager.active?.id ?? 'mission';
  }

  function legalActions() {
    const actions = [];
    const current = interactions.current;
    if (current && current.enabled !== false) {
      actions.push({
        id: 'interact',
        type: 'world-interaction',
        label: String(current.label ?? 'HEREKET')
      });
    }
    actions.push({
      id: 'wait',
      type: 'wait',
      label: 'Wait',
      idle: true,
      input: { kind: 'time', everyMs: 500 }
    });
    return actions;
  }

  function state() {
    return capture();
  }

  function reset(nextSeed = 1) {
    const resetState = {
      ...clone(initial),
      seed: normalizeSeed(nextSeed),
      turn: 0,
      idleTicks: 0,
      lastAction: 'reset'
    };
    if (!applySnapshot(resetState)) return false;
    return state();
  }

  function step(action) {
    const id = typeof action === 'string' ? action : action?.id;
    if (!legalActions().some((item) => item.id === id)) return false;
    if (id === 'interact') {
      const result = interactions.activate();
      if (!result) return false;
    } else if (id === 'wait') {
      idleTicks += 1;
    } else {
      return false;
    }
    turn += 1;
    lastAction = id;
    return state();
  }

  return Object.freeze({
    version: 1,
    reset,
    state,
    getState: state,
    legalActions,
    step,
    status,
    progress,
    phase,
    snapshot: state,
    restore: applySnapshot
  });
}

export function installGameAnythingBridge(dependencies, target = globalThis.window) {
  if (!target) throw new Error('Game-Anything bridge requires a browser window.');
  const api = createGameAnythingBridge(dependencies);
  Object.defineProperty(target, '__GA__', {
    configurable: true,
    enumerable: false,
    writable: false,
    value: api
  });
  target.dispatchEvent?.(new Event('ashgabat:game-anything-ready'));
  return api;
}
