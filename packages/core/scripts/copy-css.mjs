import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(pkgRoot, 'dist');
mkdirSync(distDir, { recursive: true });

for (const file of ['monarch.css', 'monarch-tailwind.css']) {
  copyFileSync(join(pkgRoot, 'src', file), join(distDir, file));
}
