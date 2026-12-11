const LEVELS = ['high', 'medium', 'low'];
export class AdaptiveQualityGovernor {
  constructor({ lowFpsThreshold = 24, windowsBeforeDowngrade = 3 } = {}) {
    this.lowFpsThreshold = lowFpsThreshold;
    this.windowsBeforeDowngrade = windowsBeforeDowngrade;
    this.lowWindows = 0;
  }
  update(fps, currentQuality) {
    const index = LEVELS.indexOf(currentQuality);
    if (index < 0 || index === LEVELS.length - 1 || !Number.isFinite(fps)) {
      this.lowWindows = 0;
      return null;
    }
    if (fps >= this.lowFpsThreshold) {
      this.lowWindows = 0;
      return null;
    }
    this.lowWindows++;
    if (this.lowWindows < this.windowsBeforeDowngrade) return null;
    this.lowWindows = 0;
    return LEVELS[index + 1];
  }
  reset() { this.lowWindows = 0; }
}
