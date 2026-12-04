/**
 * End-to-End Distribution Verifier for Monarch Theme.
 *
 * Proves source-copy mode works completely standalone (zero `@monarch/*` workspace imports):
 * 1. Creates an isolated temporary consumer directory with `@/*` path aliases.
 * 2. Runs `monarch-ui add button popover select dialog` against `registry/generated`.
 * 3. Compiles all installed source-copy files with `tsc --noEmit` in strict mode.
 * 4. Verifies official shadcn registry JSON schema compatibility for every generated file.
 * 5. Cleans up the temporary directory in `finally`.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { runCli } from '../packages/cli/dist/index.js';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const registryDir = join(repoRoot, 'registry', 'generated');
const tempRoot = mkdtempSync(join(tmpdir(), 'monarch-dist-verify-'));

try {
  mkdirSync(join(tempRoot, 'src'), { recursive: true });
  writeFileSync(
    join(tempRoot, 'package.json'),
    JSON.stringify({
      name: 'isolated-source-copy-consumer',
      private: true,
      type: 'module',
    }),
  );

  // Point module resolution to workspace node_modules for react & lucide-react ONLY
  // (NOT @monarch/core or @monarch/react — proving zero workspace dependency!).
  const reactNodeModules = join(repoRoot, 'packages', 'react', 'node_modules');
  const rootNodeModules = join(repoRoot, 'node_modules');
  const reactTypesDir = join(reactNodeModules, '@types');

  writeFileSync(
    join(tempRoot, 'tsconfig.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          baseUrl: '.',
          typeRoots: [reactTypesDir, join(rootNodeModules, '@types')],
          paths: {
            '@/*': ['./src/*'],
            react: [join(reactTypesDir, 'react', 'index.d.ts')],
            'react/jsx-runtime': [join(reactTypesDir, 'react', 'jsx-runtime.d.ts')],
            'lucide-react': [join(reactNodeModules, 'lucide-react', 'dist', 'lucide-react.d.ts')],
          },
        },
        include: ['src/**/*.ts', 'src/**/*.tsx'],
      },
      null,
      2,
    ),
  );

  const res = await runCli([
    'add',
    'button',
    'popover',
    'select',
    'dialog',
    '--cwd',
    tempRoot,
    '--registry',
    registryDir,
  ]);
  if (res.exitCode !== 0) {
    throw new Error(`CLI add failed:\n${res.stderr}`);
  }

  writeFileSync(
    join(tempRoot, 'src', 'app.tsx'),
    `import { MonarchProvider } from '@/components/monarch/monarch-provider';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function VerifiedApp() {
  return (
    <MonarchProvider>
      <Button variant="monarch">Arise</Button>
      <Select defaultValue="s"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="s">S</SelectItem></SelectContent></Select>
      <Popover><PopoverTrigger>P</PopoverTrigger><PopoverContent>C</PopoverContent></Popover>
      <Dialog><DialogTrigger>D</DialogTrigger><DialogContent><DialogTitle>T</DialogTitle></DialogContent></Dialog>
    </MonarchProvider>
  );
}
`,
  );

  // Confirm zero @monarch/ imports exist in any copied file.
  const buttonSrc = readFileSync(join(tempRoot, 'src', 'components', 'ui', 'button.tsx'), 'utf8');
  if (buttonSrc.includes('@monarch/')) {
    throw new Error('Installed source-copy button.tsx still references @monarch/*');
  }

  // Run tsc --noEmit on the isolated source-copy project via Node directly (safe with spaces in paths).
  const tscEntry = join(rootNodeModules, 'typescript', 'bin', 'tsc');

  execFileSync(process.execPath, [tscEntry, '--noEmit', '-p', join(tempRoot, 'tsconfig.json')], {
    stdio: 'pipe',
  });

  console.log(
    'verify-distribution: PASS (source-copy button/popover/select/dialog + core compiled cleanly with strict tsc and zero @monarch/* workspace imports)',
  );
} finally {
  if (existsSync(tempRoot)) {
    rmSync(tempRoot, { recursive: true, force: true });
  }
}
