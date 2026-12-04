#!/usr/bin/env node

import { runCli } from './commands/runner.js';

export {
  CLI_VERSION,
  parseCliArgs,
  runCli,
  type CommandResult,
  type ParsedArgs,
} from './commands/runner.js';
export {
  installRegistryItems,
  type InstallOptions,
  type InstallReport,
} from './installers/files.js';
export { createRegistryClient, type RegistryClient } from './registry/client.js';
export { resolveDependencyGraph } from './resolvers/dependency-graph.js';
export {
  detectAliasPrefix,
  detectPackageManager,
  detectProject,
  rewriteImportAliases,
  type DetectedFramework,
  type DetectedPackageManager,
  type MonarchProjectConfig,
} from './resolvers/project.js';
export {
  assertSafeRelativeTarget,
  parseRegistryIndex,
  parseRegistryItem,
  type RegistryFilePayload,
  type RegistryIndexPayload,
  type RegistryItemPayload,
} from './schemas/registry.js';
export { createSimpleDiff, resolveSafeDestination } from './utils/safe-fs.js';

const invokedDirectly =
  process.argv[1] !== undefined &&
  (process.argv[1].endsWith('index.js') || process.argv[1].endsWith('monarch-ui'));

if (invokedDirectly) {
  const result = await runCli(process.argv.slice(2));
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  process.exit(result.exitCode);
}
