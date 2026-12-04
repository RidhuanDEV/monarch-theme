import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

import {
  assertSafeRelativeTarget,
  detectPackageManager,
  detectProject,
  parseRegistryItem,
  resolveDependencyGraph,
  resolveSafeDestination,
  rewriteImportAliases,
  runCli,
  type RegistryClient,
  type RegistryIndexPayload,
  type RegistryItemPayload,
} from '../src/index.js';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const generatedRegistry = join(repoRoot, 'registry', 'generated');
const tempDirs: string[] = [];

function makeTempProject(): string {
  const dir = mkdtempSync(join(tmpdir(), 'monarch-cli-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && existsSync(dir)) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('Project & alias detection', () => {
  it('detects Next.js, Vite, package managers, Tailwind, and tsconfig aliases', () => {
    const dir = makeTempProject();
    writeFileSync(
      join(dir, 'package.json'),
      JSON.stringify({
        name: 'demo-next',
        dependencies: { next: '15.0.0', react: '19.0.0' },
        devDependencies: { tailwindcss: '4.0.0' },
      }),
    );
    writeFileSync(join(dir, 'pnpm-lock.yaml'), 'lockfileVersion: 9\n');
    writeFileSync(
      join(dir, 'tsconfig.json'),
      JSON.stringify({ compilerOptions: { paths: { '~/*': ['./app/*'] } } }),
    );
    writeFileSync(join(dir, 'components.json'), JSON.stringify({ style: 'new-york' }));

    const info = detectProject(dir);
    expect(info.framework).toBe('nextjs');
    expect(info.packageManager).toBe('pnpm');
    expect(info.hasTailwind).toBe(true);
    expect(info.aliasPrefix).toBe('~/');
    expect(info.srcDir).toBe('app');
    expect(info.hasShadcnConfig).toBe(true);
    expect(rewriteImportAliases("import { cn } from '@/lib/monarch/cn';", '~/')).toBe(
      "import { cn } from '~/lib/monarch/cn';",
    );

    const yarnDir = makeTempProject();
    writeFileSync(join(yarnDir, 'yarn.lock'), '');
    expect(detectPackageManager(yarnDir)).toBe('yarn');
  });
});

describe('Security & dependency graph validation', () => {
  it('rejects path traversal, absolute paths, and malformed registry items', () => {
    const root = makeTempProject();
    expect(() => {
      assertSafeRelativeTarget('../evil.ts');
    }).toThrow(/traversal/i);
    expect(() => {
      resolveSafeDestination(root, '../../outside.ts');
    }).toThrow(/Security violation/i);
    expect(() => {
      parseRegistryItem({
        name: 'bad',
        type: 'registry:ui',
        dependencies: ['valid; rm -rf /'],
        files: [{ path: 'a.ts', type: 'registry:ui', content: '' }],
      });
    }).toThrow(/invalid npm dependency/i);
  });

  it('rejects circular registry dependencies', async () => {
    const items: Record<string, RegistryItemPayload> = {
      a: {
        name: 'a',
        type: 'registry:ui',
        title: 'A',
        description: '',
        categories: [],
        dependencies: [],
        registryDependencies: ['@monarch/b'],
        files: [{ path: 'a.ts', target: 'a.ts', type: 'registry:ui', content: '' }],
      },
      b: {
        name: 'b',
        type: 'registry:ui',
        title: 'B',
        description: '',
        categories: [],
        dependencies: [],
        registryDependencies: ['@monarch/a'],
        files: [{ path: 'b.ts', target: 'b.ts', type: 'registry:ui', content: '' }],
      },
    };
    const fakeClient: RegistryClient = {
      fetchIndex(): Promise<RegistryIndexPayload> {
        return Promise.resolve({ name: '@monarch', homepage: '', items: Object.values(items) });
      },
      fetchItem(name: string): Promise<RegistryItemPayload> {
        const key = name.replace(/^@monarch\//, '');
        const found = items[key];
        if (!found) return Promise.reject(new Error(`Missing ${name}`));
        return Promise.resolve(found);
      },
    };

    await expect(resolveDependencyGraph(['a'], fakeClient)).rejects.toThrow(/Circular/i);
  });
});

describe('CLI end-to-end commands (init, add, dry-run, conflicts, diff, list, search, info, doctor)', () => {
  it('runs list, search, info, init, add (recursive), dry-run, conflict protection, diff, and doctor', async () => {
    const proj = makeTempProject();
    mkdirSync(join(proj, 'src'), { recursive: true });
    writeFileSync(
      join(proj, 'package.json'),
      JSON.stringify({ name: 'vite-app', devDependencies: { vite: '8.0.0' } }),
    );
    writeFileSync(join(proj, 'tsconfig.json'), JSON.stringify({ compilerOptions: {} }));
    const existingShadcn = JSON.stringify({
      registries: { '@other': 'https://example.test/{name}.json' },
    });
    writeFileSync(join(proj, 'components.json'), existingShadcn);

    const listRes = await runCli(['list', '--registry', generatedRegistry]);
    expect(listRes.exitCode).toBe(0);
    expect(listRes.stdout).toContain('button');
    expect(listRes.stdout).toContain('dialog');

    const searchRes = await runCli(['search', 'dialog', '--registry', generatedRegistry]);
    expect(searchRes.exitCode).toBe(0);
    expect(searchRes.stdout).toContain('Dialog');

    const infoRes = await runCli(['info', 'select', '--registry', generatedRegistry]);
    expect(infoRes.exitCode).toBe(0);
    expect(infoRes.stdout).toContain('lucide-react');

    // Dry-run must write zero files
    const dryRes = await runCli([
      'add',
      'button',
      '--cwd',
      proj,
      '--registry',
      generatedRegistry,
      '--dry-run',
    ]);
    expect(dryRes.exitCode).toBe(0);
    expect(existsSync(join(proj, 'src', 'components', 'ui', 'button.tsx'))).toBe(false);

    // Init writes monarch.json & core without touching components.json
    const initRes = await runCli(['init', '--cwd', proj, '--registry', generatedRegistry, '--yes']);
    expect(initRes.exitCode).toBe(0);
    expect(existsSync(join(proj, 'monarch.json'))).toBe(true);
    expect(readFileSync(join(proj, 'components.json'), 'utf8')).toBe(existingShadcn);

    // Add button recursively installs monarch-core -> monarch-provider -> button
    const addRes = await runCli(['add', 'button', '--cwd', proj, '--registry', generatedRegistry]);
    expect(addRes.exitCode).toBe(0);
    const buttonPath = join(proj, 'src', 'components', 'ui', 'button.tsx');
    expect(existsSync(buttonPath)).toBe(true);
    expect(existsSync(join(proj, 'src', 'lib', 'monarch', 'core', 'monarch-fx.ts'))).toBe(true);

    // Modify button locally -> add without --overwrite MUST protect developer changes
    writeFileSync(buttonPath, '// local developer edit\n');
    const conflictRes = await runCli([
      'add',
      'button',
      '--cwd',
      proj,
      '--registry',
      generatedRegistry,
    ]);
    expect(conflictRes.exitCode).toBe(0);
    expect(conflictRes.stdout).toContain('Conflicts detected');
    expect(readFileSync(buttonPath, 'utf8')).toBe('// local developer edit\n');

    // Diff reports local changes
    const diffRes = await runCli([
      'diff',
      'button',
      '--cwd',
      proj,
      '--registry',
      generatedRegistry,
    ]);
    expect(diffRes.exitCode).toBe(0);
    expect(diffRes.stdout).toContain('- // local developer edit');

    // Overwrite explicitly restores registry version
    const overwriteRes = await runCli([
      'add',
      'button',
      '--cwd',
      proj,
      '--registry',
      generatedRegistry,
      '--overwrite',
    ]);
    expect(overwriteRes.exitCode).toBe(0);
    expect(readFileSync(buttonPath, 'utf8')).toContain('data-slot="button"');

    // Doctor reports healthy installation
    const docRes = await runCli(['doctor', '--cwd', proj, '--registry', generatedRegistry]);
    expect(docRes.exitCode).toBe(0);
    expect(docRes.stdout).toContain('Core CSS (src/lib/monarch/monarch.css): OK');
    expect(docRes.stdout).toContain('Registry Reachable: OK');
  });
});
