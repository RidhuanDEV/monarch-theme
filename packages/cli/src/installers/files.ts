import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { rewriteImportAliases, type MonarchProjectConfig } from '../resolvers/project.js';
import type { RegistryItemPayload } from '../schemas/registry.js';
import { createSimpleDiff, resolveSafeDestination } from '../utils/safe-fs.js';

export interface InstallOptions {
  readonly cwd: string;
  readonly basePath?: string | undefined;
  readonly dryRun: boolean;
  readonly overwrite: boolean;
  readonly project: MonarchProjectConfig;
}

export interface InstallReport {
  readonly installed: readonly string[];
  readonly skipped: readonly string[];
  readonly diffs: readonly string[];
  readonly missingPackages: readonly string[];
}

export function installRegistryItems(
  items: readonly RegistryItemPayload[],
  options: InstallOptions,
): InstallReport {
  const installed: string[] = [];
  const skipped: string[] = [];
  const diffs: string[] = [];
  const requiredDeps = new Set<string>();
  const baseDir = options.basePath ?? options.project.srcDir;

  // Plan writes first, tracking backups for rollback if any write fails midway.
  interface PlannedWrite {
    readonly relTarget: string;
    readonly absDest: string;
    readonly content: string;
    readonly existedBefore: boolean;
    readonly previousContent: string | null;
  }

  const planned: PlannedWrite[] = [];

  for (const item of items) {
    for (const dep of item.dependencies) requiredDeps.add(dep);

    for (const file of item.files) {
      const relTarget =
        baseDir === '.' || baseDir === ''
          ? file.target
          : join(baseDir, file.target).replace(/\\/g, '/');
      const absDest = resolveSafeDestination(options.cwd, relTarget);
      const content = rewriteImportAliases(file.content, options.project.aliasPrefix);

      if (existsSync(absDest)) {
        const current = readFileSync(absDest, 'utf8');
        if (current === content) {
          skipped.push(relTarget);
          continue;
        }
        diffs.push(createSimpleDiff(current, content, relTarget));
        if (!options.overwrite) {
          skipped.push(relTarget);
          continue;
        }
        planned.push({
          relTarget,
          absDest,
          content,
          existedBefore: true,
          previousContent: current,
        });
      } else {
        planned.push({
          relTarget,
          absDest,
          content,
          existedBefore: false,
          previousContent: null,
        });
      }
    }
  }

  if (options.dryRun) {
    for (const p of planned) installed.push(p.relTarget);
    return {
      installed,
      skipped,
      diffs,
      missingPackages: Array.from(requiredDeps),
    };
  }

  const completed: PlannedWrite[] = [];
  try {
    for (const plan of planned) {
      mkdirSync(dirname(plan.absDest), { recursive: true });
      writeFileSync(plan.absDest, plan.content, 'utf8');
      completed.push(plan);
      installed.push(plan.relTarget);
    }
  } catch (err: unknown) {
    // Rollback partial writes cleanly.
    for (const written of completed.reverse()) {
      try {
        if (written.existedBefore && written.previousContent !== null) {
          writeFileSync(written.absDest, written.previousContent, 'utf8');
        } else if (!written.existedBefore && existsSync(written.absDest)) {
          unlinkSync(written.absDest);
        }
      } catch {
        // Best-effort rollback.
      }
    }
    throw err;
  }

  return {
    installed,
    skipped,
    diffs,
    missingPackages: Array.from(requiredDeps),
  };
}
