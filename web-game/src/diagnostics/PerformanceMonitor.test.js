import test from 'node:test';
import assert from 'node:assert/strict';
import { PerformanceMonitor } from './PerformanceMonitor.js';

test('performance monitor reports frame timing, average FPS and long frames', () => {
  const monitor = new PerformanceMonitor();
  monitor.recordFrame(1000);
  monitor.recordFrame(1016);
  monitor.recordFrame(1076);
  const report = monitor.snapshot(1076);
  assert.equal(report.frames, 2);
  assert.equal(report.longFrames, 1);
  assert.equal(report.averageFrameMs, 38);
  assert.ok(report.averageFps > 0);
  assert.ok(report.p95FrameMs >= 60);
});

test('touch latency is measured per pointer and unsupported native metrics remain unavailable', () => {
  const monitor = new PerformanceMonitor();
  monitor.markTouchStart(7, 2000);
  monitor.markTouchEnd(7, 2042);
  const report = monitor.snapshot(2100);
  assert.equal(report.touchSamples, 1);
  assert.equal(report.averageTouchLatencyMs, 42);
  assert.equal(report.nativeRamMB, null);
  assert.equal(report.thermalStatus, 'not-exposed-by-webview');
});
