/**
 * Deterministic Registry Validator for Monarch Theme.
 *
 * Verifies:
 * - Official shadcn JSON schema URLs and required item fields
 * - Unique component names
 * - Safe relative target paths (no path traversal, no absolute developer machine paths)
 * - Dependency graph validity (no missing deps, no circular dependencies, no bare internal names)
 * - Zero workspace-only `@monarch/*` imports in distributed source-copy files
 * - Zero secrets or credentials
 * - Generated artifacts match canonical sources byte-for-byte
 */

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  generateRegistryPayloads,
  REGISTRY_ITEM_SCHEMA,
  REGISTRY_SCHEMA,
} from './build-registry.js';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const FORBIDDEN_PATTERNS: readonly { readonly label: string; readonly regex: RegExp }[] = [
  { label: 'workspace @monarch/* import', regex: /from\s+['"]@monarch\/[^'"]+['"]/ },
  { label: 'Windows absolute machine path', regex: /[A-Za-z]:\\Users\\|[A-Za-z]:\\Ridhuan/ },
  { label: 'POSIX absolute home path', regex: /\/Users\/[^/\s]+\/|\/home\/[^/\s]+\// },
  { label: 'possible hardcoded secret token', regex: /(?:ghp_|sk-|AKIA)[A-Za-z0-9]{16,}/ },
];

function assertSafeRelativePath(pathStr: string, context: string): void {
  if (
    pathStr.length === 0 ||
    pathStr.startsWith('/') ||
    pathStr.startsWith('\\') ||
    /^[A-Za-z]:/.test(pathStr) ||
    pathStr.split(/[\\/]/).includes('..')
  ) {
    throw new Error(`${context}: unsafe target path "${pathStr}"`);
  }
}

export function validateRegistry(rootDir = repoRoot): { readonly itemCount: number } {
  const { index, items } = generateRegistryPayloads(rootDir);

  if (index.$schema !== REGISTRY_SCHEMA) {
    throw new Error(`Invalid index $schema: ${index.$schema}`);
  }

  const seenNames = new Set<string>();
  const itemMap = new Map(items.map((item) => [item.name, item]));

  for (const item of items) {
    if (item.$schema !== REGISTRY_ITEM_SCHEMA) {
      throw new Error(`${item.name}: invalid $schema "${item.$schema}"`);
    }
    if (seenNames.has(item.name)) {
      throw new Error(`Duplicate registry item name: ${item.name}`);
    }
    seenNames.add(item.name);

    if (item.files.length === 0) {
      throw new Error(`${item.name}: must include at least one file`);
    }

    for (const dep of item.registryDependencies) {
      if (!dep.startsWith('@monarch/') && !dep.startsWith('https://')) {
        throw new Error(
          `${item.name}: bare internal registryDependency "${dep}" is forbidden; use "@monarch/<name>"`,
        );
      }
      if (dep.startsWith('@monarch/')) {
        const depName = dep.slice('@monarch/'.length);
        if (!itemMap.has(depName)) {
          throw new Error(`${item.name}: missing internal registryDependency "${dep}"`);
        }
      }
    }

    for (const file of item.files) {
      assertSafeRelativePath(file.path, `${item.name}.path`);
      assertSafeRelativePath(file.target, `${item.name}.target`);
      for (const rule of FORBIDDEN_PATTERNS) {
        if (rule.regex.test(file.content)) {
          throw new Error(`${item.name} (${file.target}): forbidden ${rule.label}`);
        }
      }
    }
  }

  // Cycle detection via DFS over internal registryDependencies.
  const visiting = new Set<string>();
  const visited = new Set<string>();

  const dfs = (name: string): void => {
    if (visited.has(name)) return;
    if (visiting.has(name)) {
      throw new Error(`Circular registryDependency detected involving "${name}"`);
    }
    visiting.add(name);
    const current = itemMap.get(name);
    if (current) {
      for (const dep of current.registryDependencies) {
        if (dep.startsWith('@monarch/')) {
          dfs(dep.slice('@monarch/'.length));
        }
      }
    }
    visiting.delete(name);
    visited.add(name);
  };

  for (const item of items) {
    dfs(item.name);
  }

  // Verify on-disk generated files match canonical build output byte-for-byte.
  const expectedIndex = `${JSON.stringify(index, null, 2)}\n`;
  for (const indexPath of [
    join(rootDir, 'registry', 'registry.json'),
    join(rootDir, 'registry', 'generated', 'registry.json'),
  ]) {
    if (!existsSync(indexPath)) {
      throw new Error(`Missing generated registry index: ${indexPath}`);
    }
    if (readFileSync(indexPath, 'utf8') !== expectedIndex) {
      throw new Error(`Registry drift detected in ${indexPath}; run "pnpm build:registry"`);
    }
  }

  for (const item of items) {
    const filePath = join(rootDir, 'registry', 'generated', `${item.name}.json`);
    if (!existsSync(filePath)) {
      throw new Error(`Missing generated item: ${filePath}`);
    }
    const expected = `${JSON.stringify(item, null, 2)}\n`;
    if (readFileSync(filePath, 'utf8') !== expected) {
      throw new Error(`Registry drift detected in ${filePath}; run "pnpm build:registry"`);
    }
  }

  return { itemCount: items.length };
}

const isDirectRun =
  process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const result = validateRegistry(repoRoot);
  console.log(
    `validate-registry: PASS (${String(result.itemCount)} items verified, zero drift, valid DAG)`,
  );
}
