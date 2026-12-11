export class UiUpdateScheduler {
  constructor(intervalSeconds = 0.1) {
    this.intervalSeconds = Number.isFinite(intervalSeconds) && intervalSeconds > 0 ? intervalSeconds : 0.1;
    this.elapsed = 0;
  }
  update(deltaSeconds) {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return false;
    this.elapsed += Math.min(deltaSeconds, 0.25);
    if (this.elapsed < this.intervalSeconds) return false;
    this.elapsed %= this.intervalSeconds;
    return true;
  }
  reset() {
    this.elapsed = 0;
  }
}
