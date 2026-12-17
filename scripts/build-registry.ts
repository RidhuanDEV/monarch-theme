/**
 * Single-Source-of-Truth Registry Generator for Monarch Theme.
 *
 * Reads canonical implementations from `packages/core/src/*` and
 * `packages/react/src/*`, transforms workspace imports into installable
 * source-copy imports, and emits shadcn-compatible JSON files into
 * `registry/registry.json` and `registry/generated/*.json`.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const REGISTRY_SCHEMA = 'https://ui.shadcn.com/schema/registry.json';
export const REGISTRY_ITEM_SCHEMA = 'https://ui.shadcn.com/schema/registry-item.json';

export type RegistryItemType =
  | 'registry:ui'
  | 'registry:component'
  | 'registry:block'
  | 'registry:hook'
  | 'registry:lib'
  | 'registry:theme'
  | 'registry:style'
  | 'registry:file';

export interface MetadataFileEntry {
  readonly source: string;
  readonly path: string;
  readonly target: string;
  readonly type: RegistryItemType;
}

export interface MetadataItemEntry {
  readonly name: string;
  readonly type: RegistryItemType;
  readonly title: string;
  readonly description: string;
  readonly categories: readonly string[];
  readonly status: 'stable' | 'beta' | 'experimental';
  readonly dependencies: readonly string[];
  readonly registryDependencies: readonly string[];
  readonly files: readonly MetadataFileEntry[];
}

export interface MetadataManifest {
  readonly namespace: string;
  readonly homepage: string;
  readonly version: string;
  readonly items: readonly MetadataItemEntry[];
}

export interface GeneratedRegistryFile {
  readonly path: string;
  readonly target: string;
  readonly type: RegistryItemType;
  readonly content: string;
}

export interface GeneratedRegistryItem {
  readonly $schema: string;
  readonly name: string;
  readonly type: RegistryItemType;
  readonly title: string;
  readonly description: string;
  readonly categories: readonly string[];
  readonly dependencies: readonly string[];
  readonly registryDependencies: readonly string[];
  readonly files: readonly GeneratedRegistryFile[];
  readonly meta: {
    readonly version: string;
    readonly status: 'stable' | 'beta' | 'experimental';
    readonly namespace: string;
  };
}

export interface GeneratedRegistryIndex {
  readonly $schema: string;
  readonly name: string;
  readonly homepage: string;
  readonly items: readonly Omit<GeneratedRegistryItem, '$schema'>[];
}

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Deterministically rewrites canonical workspace imports into local alias paths
 * suitable for shadcn / Monarch source-copy installations.
 */
export function transformSourceForRegistry(source: string, sourceRelativePath: string): string {
  let out = source;

  // Replace workspace package import `@monarch/core` with local alias.
  out = out.replace(/from\s+['"]@monarch\/core['"]/g, "from '@/lib/monarch/core'");

  // Replace React package internal relative imports with canonical source-copy aliases.
  if (sourceRelativePath.startsWith('packages/react/src/')) {
    out = out.replace(/from\s+['"]\.\.\/hooks\/([a-z0-9-]+)\.js['"]/g, "from '@/hooks/$1'");
    out = out.replace(
      /from\s+['"]\.\.\/providers\/monarch-provider\.js['"]/g,
      "from '@/components/monarch/monarch-provider'",
    );
    out = out.replace(/from\s+['"]\.\.\/lib\/cn\.js['"]/g, "from '@/lib/monarch/cn'");
    out = out.replace(
      /from\s+['"]\.\.\/components\/([a-z0-9-]+)\.js['"]/g,
      "from '@/components/ui/$1'",
    );
  }

  // Strip NodeNext `.js` extensions on local relative TypeScript imports for bundler ergonomics.
  if (sourceRelativePath.endsWith('.ts') || sourceRelativePath.endsWith('.tsx')) {
    out = out.replace(/(from\s+['"]\.\/[^'"]+)\.js(['"])/g, '$1$2');
  }

  return out;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(obj: Record<string, unknown>, key: string): string {
  const val = obj[key];
  if (typeof val !== 'string') throw new Error(`Expected string for "${key}"`);
  return val;
}

function readStringArray(obj: Record<string, unknown>, key: string): string[] {
  const val = obj[key];
  if (!Array.isArray(val) || !val.every((v) => typeof v === 'string')) {
    throw new Error(`Expected string[] for "${key}"`);
  }
  return val;
}

function isRegistryItemType(v: string): v is RegistryItemType {
  return (
    v === 'registry:ui' ||
    v === 'registry:component' ||
    v === 'registry:block' ||
    v === 'registry:hook' ||
    v === 'registry:lib' ||
    v === 'registry:theme' ||
    v === 'registry:style' ||
    v === 'registry:file'
  );
}

export function loadMetadataManifest(rootDir = repoRoot): MetadataManifest {
  const raw: unknown = JSON.parse(
    readFileSync(join(rootDir, 'registry', 'metadata', 'items.json'), 'utf8'),
  );
  if (!isRecord(raw) || !Array.isArray(raw['items'])) {
    throw new Error('Invalid registry/metadata/items.json');
  }

  const items: MetadataItemEntry[] = raw['items'].map((entry: unknown) => {
    if (!isRecord(entry) || !Array.isArray(entry['files'])) {
      throw new Error('Invalid metadata item entry');
    }
    const typeStr = readString(entry, 'type');
    if (!isRegistryItemType(typeStr)) throw new Error(`Invalid registry item type: ${typeStr}`);
    const statusStr = readString(entry, 'status');
    const status: 'stable' | 'beta' | 'experimental' =
      statusStr === 'beta' || statusStr === 'experimental' ? statusStr : 'stable';

    const files: MetadataFileEntry[] = entry['files'].map((f: unknown) => {
      if (!isRecord(f)) throw new Error('Invalid file entry');
      const ft = readString(f, 'type');
      if (!isRegistryItemType(ft)) throw new Error(`Invalid file type: ${ft}`);
      return {
        source: readString(f, 'source'),
        path: readString(f, 'path'),
        target: readString(f, 'target'),
        type: ft,
      };
    });

    return {
      name: readString(entry, 'name'),
      type: typeStr,
      title: readString(entry, 'title'),
      description: readString(entry, 'description'),
      categories: readStringArray(entry, 'categories'),
      status,
      dependencies: readStringArray(entry, 'dependencies'),
      registryDependencies: readStringArray(entry, 'registryDependencies'),
      files,
    };
  });

  return {
    namespace: readString(raw, 'namespace'),
    homepage: readString(raw, 'homepage'),
    version: readString(raw, 'version'),
    items,
  };
}

export function generateRegistryPayloads(rootDir = repoRoot): {
  readonly index: GeneratedRegistryIndex;
  readonly items: readonly GeneratedRegistryItem[];
} {
  const manifest = loadMetadataManifest(rootDir);

  const items: GeneratedRegistryItem[] = manifest.items.map((item) => {
    const files: GeneratedRegistryFile[] = item.files.map((fileEntry) => {
      const absSource = join(rootDir, fileEntry.source);
      const rawContent = readFileSync(absSource, 'utf8');
      const transformed = transformSourceForRegistry(rawContent, fileEntry.source);
      return {
        path: fileEntry.path,
        target: fileEntry.target,
        type: fileEntry.type,
        content: transformed,
      };
    });

    return {
      $schema: REGISTRY_ITEM_SCHEMA,
      name: item.name,
      type: item.type,
      title: item.title,
      description: item.description,
      categories: item.categories,
      dependencies: item.dependencies,
      registryDependencies: item.registryDependencies,
      files,
      meta: {
        version: manifest.version,
        status: item.status,
        namespace: manifest.namespace,
      },
    };
  });

  const index: GeneratedRegistryIndex = {
    $schema: REGISTRY_SCHEMA,
    name: manifest.namespace,
    homepage: manifest.homepage,
    items: items.map(({ $schema: _omit, ...rest }) => rest),
  };

  return { index, items };
}

export function writeRegistryFiles(rootDir = repoRoot): void {
  const { index, items } = generateRegistryPayloads(rootDir);
  const generatedDir = join(rootDir, 'registry', 'generated');
  mkdirSync(generatedDir, { recursive: true });

  const indexJson = `${JSON.stringify(index, null, 2)}\n`;
  writeFileSync(join(rootDir, 'registry', 'registry.json'), indexJson, 'utf8');
  writeFileSync(join(generatedDir, 'registry.json'), indexJson, 'utf8');

  for (const item of items) {
    writeFileSync(
      join(generatedDir, `${item.name}.json`),
      `${JSON.stringify(item, null, 2)}\n`,
      'utf8',
    );
  }
}

const isDirectRun =
  process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  writeRegistryFiles(repoRoot);
  const { items } = generateRegistryPayloads(repoRoot);
  console.log(
    `build-registry: generated ${String(items.length)} shadcn-compatible registry items in registry/generated/`,
  );
}
