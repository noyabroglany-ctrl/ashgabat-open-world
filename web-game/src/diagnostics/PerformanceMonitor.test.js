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

test('pointer dispatch delay is distinguished from gesture duration', () => {
  const monitor = new PerformanceMonitor();
  monitor.markTouchStart(7, 2004, 2000);
  monitor.markTouchEnd(7, 2044, 2040);
  const report = monitor.snapshot(2100);
  assert.equal(report.pointerSamples, 2);
  assert.equal(report.averagePointerDispatchDelayMs, 4);
  assert.equal(report.averageGestureDurationMs, 40);
  assert.equal(report.nativeRamMB, null);
  assert.equal(report.thermalStatus, 'not-exposed-by-webview');
});
