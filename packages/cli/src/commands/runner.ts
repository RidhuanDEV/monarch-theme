import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { installRegistryItems } from '../installers/files.js';
import { createRegistryClient } from '../registry/client.js';
import { resolveDependencyGraph } from '../resolvers/dependency-graph.js';
import { detectProject, rewriteImportAliases } from '../resolvers/project.js';
import { createSimpleDiff, resolveSafeDestination } from '../utils/safe-fs.js';

export const CLI_VERSION = '0.1.0';

export interface ParsedArgs {
  readonly command: string | null;
  readonly positionals: readonly string[];
  readonly cwd: string;
  readonly path?: string | undefined;
  readonly yes: boolean;
  readonly dryRun: boolean;
  readonly overwrite: boolean;
  readonly registry: string;
  readonly help: boolean;
  readonly version: boolean;
}

export interface CommandResult {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
}

function defaultRegistryDir(): string {
  const thisDir = dirname(fileURLToPath(import.meta.url));
  // packages/cli/dist/commands -> repo root registry/generated
  return resolve(thisDir, '..', '..', '..', '..', 'registry', 'generated');
}

export function parseCliArgs(argv: readonly string[], defaultCwd = process.cwd()): ParsedArgs {
  const positionals: string[] = [];
  let cwd = defaultCwd;
  let path: string | undefined;
  let yes = false;
  let dryRun = false;
  let overwrite = false;
  let registry = defaultRegistryDir();
  let help = false;
  let version = false;

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === undefined) continue;
    if (token === '--help' || token === '-h') help = true;
    else if (token === '--version' || token === '-v') version = true;
    else if (token === '--yes' || token === '-y') yes = true;
    else if (token === '--dry-run') dryRun = true;
    else if (token === '--overwrite') overwrite = true;
    else if (token === '--cwd' && argv[i + 1] !== undefined) cwd = resolve(argv[++i] ?? cwd);
    else if (token === '--path' && argv[i + 1] !== undefined) path = argv[++i];
    else if (token === '--registry' && argv[i + 1] !== undefined) {
      registry = argv[++i] ?? registry;
    } else if (!token.startsWith('-')) {
      positionals.push(token);
    }
  }

  return {
    command: positionals[0] ?? null,
    positionals: positionals.slice(1),
    cwd,
    path,
    yes,
    dryRun,
    overwrite,
    registry,
    help,
    version,
  };
}

const HELP_TEXT = `monarch-ui v${CLI_VERSION} — Monarch Theme CLI

Usage:
  monarch-ui <command> [args] [options]

Commands:
  init                  Detect project setup, install @monarch/monarch-core, write monarch.json
  add <components...>   Install one or more components and their dependencies
  list                  List available components from the registry
  search <keyword>      Search registry components by name, title, category, or description
  info <component>      Show metadata, dependencies, and target files for a component
  diff <component>      Compare installed files against the registry source
  doctor                Inspect project configuration, core installation, and registry health

Options:
  --cwd <dir>           Target project working directory
  --path <dir>          Override relative target base directory (defaults to detected srcDir)
  --yes                 Accept installation plan without interactive prompt
  --dry-run             Preview changes without writing files or modifying config
  --overwrite           Allow overwriting modified existing files
  --registry <url|dir>  Override registry base URL or local directory
  --help                Show help
  --version             Show CLI version`;

export async function runCli(
  argv: readonly string[],
  defaultCwd = process.cwd(),
): Promise<CommandResult> {
  const args = parseCliArgs(argv, defaultCwd);

  if (args.version) {
    return { exitCode: 0, stdout: `${CLI_VERSION}\n`, stderr: '' };
  }
  if (args.help || !args.command) {
    return { exitCode: 0, stdout: `${HELP_TEXT}\n`, stderr: '' };
  }

  try {
    const client = createRegistryClient(args.registry);

    if (args.command === 'list') {
      const index = await client.fetchIndex();
      const lines = index.items.map(
        (item) => `${item.name.padEnd(20)} [${item.type}] ${item.description}`,
      );
      return { exitCode: 0, stdout: `${lines.join('\n')}\n`, stderr: '' };
    }

    if (args.command === 'search') {
      const keyword = (args.positionals[0] ?? '').trim().toLowerCase();
      if (!keyword) {
        return { exitCode: 1, stdout: '', stderr: 'Usage: monarch-ui search <keyword>\n' };
      }
      const index = await client.fetchIndex();
      const matches = index.items.filter(
        (item) =>
          item.name.toLowerCase().includes(keyword) ||
          item.title.toLowerCase().includes(keyword) ||
          item.description.toLowerCase().includes(keyword) ||
          item.categories.some((c) => c.toLowerCase().includes(keyword)),
      );
      if (matches.length === 0) {
        return { exitCode: 0, stdout: `No components matching "${keyword}".\n`, stderr: '' };
      }
      const lines = matches.map((m) => `${m.name.padEnd(20)} ${m.title} — ${m.description}`);
      return { exitCode: 0, stdout: `${lines.join('\n')}\n`, stderr: '' };
    }

    if (args.command === 'info') {
      const target = args.positionals[0];
      if (!target) {
        return { exitCode: 1, stdout: '', stderr: 'Usage: monarch-ui info <component>\n' };
      }
      const item = await client.fetchItem(target);
      const lines = [
        `${item.title} (${item.name})`,
        `Type: ${item.type}`,
        `Description: ${item.description}`,
        `Categories: ${item.categories.join(', ') || 'none'}`,
        `Dependencies: ${item.dependencies.join(', ') || 'none'}`,
        `Registry Dependencies: ${item.registryDependencies.join(', ') || 'none'}`,
        `Files:`,
        ...item.files.map((f) => `  - ${f.target} (${f.type})`),
      ];
      return { exitCode: 0, stdout: `${lines.join('\n')}\n`, stderr: '' };
    }

    if (args.command === 'init') {
      const project = detectProject(args.cwd);
      const coreItems = await resolveDependencyGraph(['monarch-core'], client);
      const report = installRegistryItems(coreItems, {
        cwd: args.cwd,
        basePath: args.path,
        dryRun: args.dryRun,
        overwrite: args.overwrite,
        project,
      });

      const configPayload = {
        $schema: 'https://ui.shadcn.com/schema/components.json',
        namespace: '@monarch',
        framework: project.framework,
        packageManager: project.packageManager,
        srcDir: args.path ?? project.srcDir,
        aliasPrefix: project.aliasPrefix,
        tailwind: project.hasTailwind,
      };

      const configPath = resolveSafeDestination(args.cwd, 'monarch.json');
      if (!args.dryRun && (!existsSync(configPath) || args.overwrite)) {
        writeFileSync(configPath, `${JSON.stringify(configPayload, null, 2)}\n`, 'utf8');
      }

      const lines = [
        `Monarch Init (${args.dryRun ? 'dry-run' : 'applied'})`,
        `  Framework: ${project.framework}`,
        `  Package Manager: ${project.packageManager}`,
        `  Source Dir: ${args.path ?? project.srcDir}`,
        `  Alias Prefix: ${project.aliasPrefix}`,
        `  Tailwind Detected: ${String(project.hasTailwind)}`,
        `  Monorepo: ${String(project.isMonorepo)}`,
        `  Existing components.json: ${String(project.hasShadcnConfig)} (preserved untouched)`,
        `  Installed (${String(report.installed.length)}): ${report.installed.join(', ') || 'none'}`,
        `  Skipped (${String(report.skipped.length)}): ${report.skipped.join(', ') || 'none'}`,
        `Next: import "${project.aliasPrefix}lib/monarch/monarch.css" in your root stylesheet and run "monarch-ui add button".`,
      ];
      return { exitCode: 0, stdout: `${lines.join('\n')}\n`, stderr: '' };
    }

    if (args.command === 'add') {
      if (args.positionals.length === 0) {
        return { exitCode: 1, stdout: '', stderr: 'Usage: monarch-ui add <component...>\n' };
      }
      const project = detectProject(args.cwd);
      const items = await resolveDependencyGraph(args.positionals, client);
      const report = installRegistryItems(items, {
        cwd: args.cwd,
        basePath: args.path,
        dryRun: args.dryRun,
        overwrite: args.overwrite,
        project,
      });

      const lines = [
        `Monarch Add (${args.dryRun ? 'dry-run' : 'applied'}): ${items.map((i) => i.name).join(', ')}`,
        `  Installed (${String(report.installed.length)}): ${report.installed.join(', ') || 'none'}`,
        `  Skipped (${String(report.skipped.length)}): ${report.skipped.join(', ') || 'none'}`,
      ];
      if (report.missingPackages.length > 0) {
        const installCmd =
          project.packageManager === 'npm'
            ? `npm install ${report.missingPackages.join(' ')}`
            : `${project.packageManager} add ${report.missingPackages.join(' ')}`;
        lines.push(`  Required packages: ${installCmd}`);
      }
      if (report.diffs.length > 0 && !args.overwrite) {
        lines.push('  Conflicts detected (pass --overwrite to replace modified files):');
        lines.push(...report.diffs);
      }
      return { exitCode: 0, stdout: `${lines.join('\n')}\n`, stderr: '' };
    }

    if (args.command === 'diff') {
      const target = args.positionals[0];
      if (!target) {
        return { exitCode: 1, stdout: '', stderr: 'Usage: monarch-ui diff <component>\n' };
      }
      const project = detectProject(args.cwd);
      const item = await client.fetchItem(target);
      const baseDir = args.path ?? project.srcDir;
      const outputs: string[] = [];

      for (const file of item.files) {
        const relTarget =
          baseDir === '.' || baseDir === ''
            ? file.target
            : join(baseDir, file.target).replace(/\\/g, '/');
        const absDest = resolveSafeDestination(args.cwd, relTarget);
        const incoming = rewriteImportAliases(file.content, project.aliasPrefix);
        if (!existsSync(absDest)) {
          outputs.push(`Not installed: ${relTarget}`);
          continue;
        }
        const existing = readFileSync(absDest, 'utf8');
        if (existing === incoming) {
          outputs.push(`Identical: ${relTarget}`);
        } else {
          outputs.push(createSimpleDiff(existing, incoming, relTarget));
        }
      }

      return { exitCode: 0, stdout: `${outputs.join('\n')}\n`, stderr: '' };
    }

    if (args.command === 'doctor') {
      const project = detectProject(args.cwd);
      const baseDir = args.path ?? project.srcDir;
      const coreCssPath = resolveSafeDestination(
        args.cwd,
        baseDir === '.' ? 'lib/monarch/monarch.css' : `${baseDir}/lib/monarch/monarch.css`,
      );
      const hasCoreCss = existsSync(coreCssPath);
      const hasTsConfig = existsSync(join(args.cwd, 'tsconfig.json'));
      const index = await client.fetchIndex();

      const lines = [
        'Monarch Doctor',
        `  Framework: ${project.framework}`,
        `  Package Manager: ${project.packageManager}`,
        `  tsconfig.json: ${hasTsConfig ? 'OK' : 'MISSING'}`,
        `  monarch.json: ${project.existingMonarchConfigPath ? 'OK' : 'NOT_FOUND'}`,
        `  Core CSS (${baseDir}/lib/monarch/monarch.css): ${hasCoreCss ? 'OK' : 'MISSING'}`,
        `  Registry Reachable: OK (${String(index.items.length)} items)`,
      ];
      return { exitCode: 0, stdout: `${lines.join('\n')}\n`, stderr: '' };
    }

    return {
      exitCode: 1,
      stdout: '',
      stderr: `Unknown command "${args.command}". Run "monarch-ui --help" for usage.\n`,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return { exitCode: 1, stdout: '', stderr: `Error: ${message}\n` };
  }
}
