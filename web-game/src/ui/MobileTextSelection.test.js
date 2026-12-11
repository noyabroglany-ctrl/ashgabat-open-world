import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');

test('mobile game HUD blocks long-press text selection', () => {
  assert.ok(css.includes('-webkit-user-select:none;'));
  assert.ok(css.includes('user-select:none;'));
  assert.ok(css.includes('-webkit-touch-callout:none;'));
});

test('diagnostics report remains selectable for copying', () => {
  assert.ok(css.includes('#diagnostics-output { -webkit-user-select:text; user-select:text;'));
});
