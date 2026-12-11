import { LoopOnce, LoopRepeat } from 'three';
import { resolveAnimationClip } from './AnimationClipMap.js';
const ONE_SHOT_STATES = new Set(['jump', 'fall', 'land', 'turn', 'stop']);
export class PlayerAnimationController {
  constructor(mixer, clips) {
    this.mixer = mixer;
    this.clips = Array.isArray(clips) ? clips : [];
    this.currentAction = null;
    this.currentState = null;
    this.pendingState = null;
    this.actions = new Map();
    this.mixer.addEventListener('finished', (event) => {
      if (event.action !== this.currentAction) return;
      const nextState = this.pendingState ?? 'idle';
      this.currentAction = null;
      this.currentState = null;
      this.pendingState = null;
      this.setState(nextState);
    });
  }
  hasState(state) {
    return Boolean(resolveAnimationClip(this.clips, state));
  }
  setState(state) {
    if (!this.hasState(state)) return false;
    if (this.currentState === state && this.currentAction?.isRunning()) return true;
    if (this.currentAction && ONE_SHOT_STATES.has(this.currentState) &&
        this.currentAction.isRunning() && !ONE_SHOT_STATES.has(state)) {
      this.pendingState = state;
      return true;
    }
    const clip = resolveAnimationClip(this.clips, state);
    let nextAction = this.actions.get(clip);
    if (!nextAction) {
      nextAction = this.mixer.clipAction(clip);
      this.actions.set(clip, nextAction);
    }
    nextAction.reset();
    nextAction.enabled = true;
    nextAction.setEffectiveTimeScale(1);
    nextAction.setEffectiveWeight(1);
    if (ONE_SHOT_STATES.has(state)) {
      nextAction.setLoop(LoopOnce, 1);
      nextAction.clampWhenFinished = true;
    } else {
      nextAction.setLoop(LoopRepeat, Infinity);
      nextAction.clampWhenFinished = false;
    }
    if (this.currentAction && this.currentAction !== nextAction) this.currentAction.fadeOut(0.18);
    nextAction.fadeIn(0.18);
    nextAction.play();
    this.currentAction = nextAction;
    this.currentState = state;
    this.pendingState = null;
    return true;
  }
  update(deltaSeconds) { this.mixer.update(deltaSeconds); }
  dispose() {
    this.mixer.stopAllAction();
    this.actions.clear();
    this.currentAction = null;
    this.currentState = null;
    this.pendingState = null;
  }
}
