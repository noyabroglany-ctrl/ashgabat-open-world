import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');

test('mobile game HUD blocks long-press text selection', () => {
  assert.match(css, /-webkit-user-select\\s*:\\s*none/i);
  assert.match(css, /user-select\\s*:\\s*none/i);
  assert.match(css, /-webkit-touch-callout\\s*:\\s*none/i);
});

test('diagnostics report remains selectable for copying', () => {
  assert.match(css, /#diagnostics-output\\s*\\{[^}]*user-select\\s*:\\s*text/is);
});
