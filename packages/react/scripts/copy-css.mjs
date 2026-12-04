import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkgRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(pkgRoot, 'dist');
mkdirSync(distDir, { recursive: true });
copyFileSync(join(pkgRoot, 'src', 'styles', 'components.css'), join(distDir, 'components.css'));
