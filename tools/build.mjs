// Stamps core.js between // >>> monarch core and // <<< monarch core markers in every component .js file.
// Usage:
//   node tools/build.mjs          stamp core.js into every component file
//   node tools/build.mjs --check  verify every component matches core.js without modifying disk

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const corePath = join(root, 'core.js');
const coreSrc = readFileSync(corePath, 'utf8').trimEnd();
const checkOnly = process.argv.includes('--check');

const START = '// >>> monarch core (copied from core.js by tools/build.mjs: edit core.js, not this block)';
const END = '// <<< monarch core';

const files = readdirSync(root)
  .filter((f) => f.endsWith('.js') && f !== 'core.js' && !f.endsWith('.config.js'))
  .sort();

let drifted = 0;
let updated = 0;

for (const file of files) {
  const full = join(root, file);
  const text = readFileSync(full, 'utf8');
  const sIdx = text.indexOf(START);
  const eIdx = text.indexOf(END);
  if (sIdx === -1 || eIdx === -1 || eIdx < sIdx) {
    console.error(`build.mjs: ${file} is missing monarch core markers`);
    process.exit(1);
  }
  const before = text.slice(0, sIdx);
  const after = text.slice(eIdx + END.length);
  const next = `${before}${START}\n${coreSrc}\n${END}${after}`;
  if (next !== text) {
    if (checkOnly) {
      console.error(`build.mjs: ${file} core block is out of date; run "node tools/build.mjs"`);
      drifted++;
    } else {
      writeFileSync(full, next);
      updated++;
    }
  }
}

if (checkOnly) {
  if (drifted > 0) process.exit(1);
  console.log(`build.mjs --check: ${files.length} component files match core.js`);
} else {
  console.log(`build.mjs: stamped core.js into ${updated} of ${files.length} component files`);
}
