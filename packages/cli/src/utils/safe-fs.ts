import { existsSync, lstatSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve } from 'node:path';

import { assertSafeRelativeTarget } from '../schemas/registry.js';

/**
 * Resolves `relativeTarget` strictly inside `projectRoot`, rejecting path
 * traversal (`..`), absolute escapes, and symlink escapes outside `projectRoot`.
 */
export function resolveSafeDestination(projectRoot: string, relativeTarget: string): string {
  assertSafeRelativeTarget(relativeTarget);

  const canonicalRoot = existsSync(projectRoot) ? realpathSync(projectRoot) : resolve(projectRoot);
  const candidate = resolve(canonicalRoot, relativeTarget);
  const rel = relative(canonicalRoot, candidate);

  if (rel.startsWith('..') || isAbsolute(rel)) {
    throw new Error(`Security violation: target "${relativeTarget}" escapes project root`);
  }

  // Walk existing ancestors from candidate up to canonicalRoot to block symlink escapes.
  let probe = candidate;
  while (probe !== canonicalRoot) {
    if (existsSync(probe)) {
      const stat = lstatSync(probe);
      if (stat.isSymbolicLink()) {
        const realProbe = realpathSync(probe);
        const realRel = relative(canonicalRoot, realProbe);
        if (realRel.startsWith('..') || isAbsolute(realRel)) {
          throw new Error(`Security violation: symlink escape rejected at "${relativeTarget}"`);
        }
      }
      const realProbe = realpathSync(probe);
      const realRel = relative(canonicalRoot, realProbe);
      if (realRel.startsWith('..') || isAbsolute(realRel)) {
        throw new Error(`Security violation: resolved path escapes root at "${relativeTarget}"`);
      }
      break;
    }
    const parent = dirname(probe);
    if (parent === probe) break;
    probe = parent;
  }

  return candidate;
}

/**
 * Computes a concise unified-style line diff preview between two texts.
 */
export function createSimpleDiff(existing: string, incoming: string, filePath: string): string {
  const oldLines = existing.split(/\r?\n/);
  const newLines = incoming.split(/\r?\n/);
  const lines: string[] = [`--- existing/${filePath}`, `+++ registry/${filePath}`];
  const max = Math.max(oldLines.length, newLines.length);

  for (let i = 0; i < max; i++) {
    const a = oldLines[i];
    const b = newLines[i];
    if (a === b) continue;
    if (a !== undefined) lines.push(`- ${a}`);
    if (b !== undefined) lines.push(`+ ${b}`);
  }
  return lines.join('\n');
}
