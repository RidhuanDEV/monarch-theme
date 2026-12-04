import type { RegistryClient } from '../registry/client.js';
import type { RegistryItemPayload } from '../schemas/registry.js';

/**
 * Recursively resolves `registryDependencies` in topological order (dependencies first)
 * and throws immediately if a circular dependency is detected.
 */
export async function resolveDependencyGraph(
  requestedNames: readonly string[],
  client: RegistryClient,
): Promise<readonly RegistryItemPayload[]> {
  const resolvedOrder: RegistryItemPayload[] = [];
  const visited = new Set<string>();
  const visiting = new Set<string>();

  const normalize = (name: string): string =>
    name.startsWith('@monarch/') ? name.slice('@monarch/'.length) : name;

  const visit = async (rawName: string): Promise<void> => {
    const name = normalize(rawName);
    if (visited.has(name)) return;
    if (visiting.has(name)) {
      throw new Error(`Circular registry dependency detected involving "${name}"`);
    }

    visiting.add(name);
    const item = await client.fetchItem(name);
    for (const dep of item.registryDependencies) {
      if (dep.startsWith('@monarch/') || /^[a-z0-9-]+$/.test(dep)) {
        await visit(dep);
      }
    }
    visiting.delete(name);
    visited.add(name);
    resolvedOrder.push(item);
  };

  for (const name of requestedNames) {
    await visit(name);
  }

  return resolvedOrder;
}
