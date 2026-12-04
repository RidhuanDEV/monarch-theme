// Automated integrity, security-hygiene, API & custom-element registry test suite for monarch-theme.
// Runs under pure Node.js (zero external test dependencies).

import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const EXPECTED_33 = [
  'accordion', 'alert', 'button', 'calendar', 'card', 'checkbox', 'color', 'combobox',
  'command', 'copy', 'counter', 'drawer', 'input', 'like', 'menu', 'modal', 'otp',
  'pagination', 'progress', 'radio', 'rating', 'select', 'slider', 'sortable', 'spinner',
  'stepper', 'tabs', 'tags', 'textarea', 'toast', 'toggle', 'tooltip', 'upload',
];
const EXTRA_HUD = ['window'];

// 1. All 33 sakuga-equivalent component files + window.js + core + metadata + docs exist.
for (const name of [...EXPECTED_33, ...EXTRA_HUD]) {
  assert.ok(existsSync(join(root, `${name}.js`)), `Missing component file: ${name}.js`);
}
for (const req of ['core.js', 'types-monarch-theme.d.ts', 'SKILL.md', 'README.md', 'LICENSE', 'starter.html', 'demo.html', 'tools/build.mjs']) {
  assert.ok(existsSync(join(root, req)), `Missing repository file: ${req}`);
}

// 2. Verify stamped core matches core.js byte-for-byte in every component file.
const coreSrc = readFileSync(join(root, 'core.js'), 'utf8').trimEnd();
const START = '// >>> monarch core (copied from core.js by tools/build.mjs: edit core.js, not this block)';
const END = '// <<< monarch core';

const jsFiles = readdirSync(root)
  .filter((f) => f.endsWith('.js') && f !== 'core.js' && !f.endsWith('.config.js'))
  .sort();
for (const file of jsFiles) {
  const src = readFileSync(join(root, file), 'utf8');
  const sIdx = src.indexOf(START);
  const eIdx = src.indexOf(END);
  assert.ok(sIdx !== -1 && eIdx > sIdx, `${file}: missing monarch core markers`);
  const embedded = src.slice(sIdx + START.length + 1, eIdx).trimEnd();
  assert.equal(embedded, coreSrc, `${file}: embedded core does not match core.js`);

  // 3. Static security & privacy invariants (mirroring sakuga-vfx audit checks).
  const body = src.slice(0, sIdx);
  assert.ok(!/\beval\s*\(/.test(body), `${file}: must not call eval()`);
  assert.ok(!/\bnew\s+Function\b/.test(body), `${file}: must not construct Function`);
  assert.ok(!/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(body), `${file}: must make zero network calls`);
  assert.ok(!/document\.cookie|localStorage|sessionStorage/.test(body), `${file}: must not touch cookies or storage`);
}

// 4. Verify every expected custom element tag is registered in its file and declared in types-monarch-theme.d.ts.
const dts = readFileSync(join(root, 'types-monarch-theme.d.ts'), 'utf8');
for (const name of EXPECTED_33) {
  const tag = `monarch-${name}`;
  const content = readFileSync(join(root, `${name}.js`), 'utf8');
  assert.ok(content.includes(`define('${tag}'`), `${name}.js must register <${tag}>`);
  assert.ok(dts.includes(`'${tag}':`), `types-monarch-theme.d.ts missing tag declaration for <${tag}>`);
}
for (const tag of ['monarch-window', 'monarch-change', 'monarch-backdrop']) {
  const winSrc = readFileSync(join(root, 'window.js'), 'utf8');
  assert.ok(winSrc.includes(`define('${tag}'`), `window.js must register <${tag}>`);
  assert.ok(dts.includes(`'${tag}':`), `types-monarch-theme.d.ts missing tag declaration for <${tag}>`);
}

console.log(`monarch-theme test suite passed: ${EXPECTED_33.length} core controls + 3 System HUD elements verified.`);
