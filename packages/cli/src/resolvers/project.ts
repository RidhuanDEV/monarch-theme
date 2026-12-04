import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

export type DetectedFramework = 'nextjs' | 'vite' | 'react' | 'vanilla';
export type DetectedPackageManager = 'pnpm' | 'yarn' | 'bun' | 'npm';

export interface MonarchProjectConfig {
  readonly framework: DetectedFramework;
  readonly packageManager: DetectedPackageManager;
  readonly srcDir: string;
  readonly aliasPrefix: string;
  readonly hasTailwind: boolean;
  readonly isMonorepo: boolean;
  readonly hasShadcnConfig: boolean;
  readonly existingMonarchConfigPath: string | null;
}

function parseJsonSafe(filePath: string): Record<string, unknown> | null {
  if (!existsSync(filePath)) return null;
  try {
    const text = readFileSync(filePath, 'utf8').replace(/^\s*\/\/.*$/gm, '');
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      const result: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(parsed)) {
        result[k] = v;
      }
      return result;
    }
    return null;
  } catch {
    return null;
  }
}

function hasDependency(pkg: Record<string, unknown> | null, name: string): boolean {
  if (!pkg) return false;
  for (const section of ['dependencies', 'devDependencies', 'peerDependencies']) {
    const group = pkg[section];
    if (typeof group === 'object' && group !== null && name in group) {
      return true;
    }
  }
  return false;
}

export function detectPackageManager(cwd: string): DetectedPackageManager {
  let dir = resolve(cwd);
  for (let depth = 0; depth < 5; depth++) {
    if (existsSync(join(dir, 'pnpm-lock.yaml')) || existsSync(join(dir, 'pnpm-workspace.yaml'))) {
      return 'pnpm';
    }
    if (existsSync(join(dir, 'bun.lockb')) || existsSync(join(dir, 'bun.lock'))) {
      return 'bun';
    }
    if (existsSync(join(dir, 'yarn.lock'))) {
      return 'yarn';
    }
    if (existsSync(join(dir, 'package-lock.json'))) {
      return 'npm';
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return 'npm';
}

export function detectAliasPrefix(cwd: string): {
  readonly aliasPrefix: string;
  readonly srcDir: string;
} {
  const defaultSrc = existsSync(join(cwd, 'src')) ? 'src' : '.';
  const tsconfig = parseJsonSafe(join(cwd, 'tsconfig.json'));
  const compilerOptions = tsconfig?.['compilerOptions'];
  if (typeof compilerOptions === 'object' && compilerOptions !== null) {
    const paths: unknown = Reflect.get(compilerOptions, 'paths');
    if (typeof paths === 'object' && paths !== null) {
      for (const [aliasKey, targets] of Object.entries(paths)) {
        if (!aliasKey.endsWith('/*') || !Array.isArray(targets)) continue;
        const first: unknown = targets[0];
        if (typeof first !== 'string') continue;
        const prefix = aliasKey.slice(0, -1); // e.g. "@/"
        const normalizedTarget = first.replace(/^\.\//, '').replace(/\/\*$/, '');
        return {
          aliasPrefix: prefix,
          srcDir: normalizedTarget.length > 0 ? normalizedTarget : defaultSrc,
        };
      }
    }
  }
  return { aliasPrefix: '@/', srcDir: defaultSrc };
}

export function detectProject(cwd: string): MonarchProjectConfig {
  const root = resolve(cwd);
  const pkg = parseJsonSafe(join(root, 'package.json'));

  let framework: DetectedFramework = 'vanilla';
  if (hasDependency(pkg, 'next')) framework = 'nextjs';
  else if (hasDependency(pkg, 'vite')) framework = 'vite';
  else if (hasDependency(pkg, 'react')) framework = 'react';

  const packageManager = detectPackageManager(root);
  const { aliasPrefix, srcDir } = detectAliasPrefix(root);
  const hasTailwind = hasDependency(pkg, 'tailwindcss');

  let isMonorepo =
    existsSync(join(root, 'pnpm-workspace.yaml')) || Boolean(pkg && 'workspaces' in pkg);
  if (!isMonorepo) {
    const parent = dirname(root);
    if (parent !== root && existsSync(join(parent, 'pnpm-workspace.yaml'))) {
      isMonorepo = true;
    }
  }

  const hasShadcnConfig = existsSync(join(root, 'components.json'));
  const monarchConfigFile = join(root, 'monarch.json');
  const existingMonarchConfigPath = existsSync(monarchConfigFile) ? monarchConfigFile : null;

  return {
    framework,
    packageManager,
    srcDir,
    aliasPrefix,
    hasTailwind,
    isMonorepo,
    hasShadcnConfig,
    existingMonarchConfigPath,
  };
}

export function rewriteImportAliases(content: string, aliasPrefix: string): string {
  if (aliasPrefix === '@/') return content;
  return content.replace(/(from\s+['"])@\//g, `$1${aliasPrefix}`);
}
