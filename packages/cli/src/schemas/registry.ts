export interface RegistryFilePayload {
  readonly path: string;
  readonly target: string;
  readonly type: string;
  readonly content: string;
}

export interface RegistryItemPayload {
  readonly $schema?: string;
  readonly name: string;
  readonly type: string;
  readonly title: string;
  readonly description: string;
  readonly categories: readonly string[];
  readonly dependencies: readonly string[];
  readonly registryDependencies: readonly string[];
  readonly files: readonly RegistryFilePayload[];
}

export interface RegistryIndexPayload {
  readonly $schema?: string;
  readonly name: string;
  readonly homepage: string;
  readonly items: readonly RegistryItemPayload[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertString(obj: Record<string, unknown>, key: string): string {
  const val = obj[key];
  if (typeof val !== 'string') {
    throw new Error(`Invalid registry payload: expected string for "${key}"`);
  }
  return val;
}

function readOptionalStringArray(obj: Record<string, unknown>, key: string): string[] {
  const val = obj[key];
  if (val === undefined) return [];
  if (!Array.isArray(val) || !val.every((entry) => typeof entry === 'string')) {
    throw new Error(`Invalid registry payload: expected string[] for "${key}"`);
  }
  return val;
}

export function assertSafeRelativeTarget(targetPath: string): void {
  if (
    targetPath.length === 0 ||
    targetPath.includes('\0') ||
    targetPath.startsWith('/') ||
    targetPath.startsWith('\\') ||
    /^[A-Za-z]:/.test(targetPath)
  ) {
    throw new Error(`Security violation: invalid target path "${targetPath}"`);
  }
  const segments = targetPath.split(/[\\/]/);
  if (segments.some((seg) => seg === '..' || seg === '')) {
    throw new Error(`Security violation: path traversal rejected in "${targetPath}"`);
  }
}

export function parseRegistryItem(raw: unknown): RegistryItemPayload {
  if (!isRecord(raw)) {
    throw new Error('Invalid registry item payload: expected JSON object');
  }
  const name = assertString(raw, 'name');
  if (!/^[a-z0-9-]+$/.test(name)) {
    throw new Error(`Invalid registry item name: "${name}"`);
  }
  const type = assertString(raw, 'type');
  const title = typeof raw['title'] === 'string' ? raw['title'] : name;
  const description = typeof raw['description'] === 'string' ? raw['description'] : '';
  const categories = readOptionalStringArray(raw, 'categories');
  const dependencies = readOptionalStringArray(raw, 'dependencies');
  const registryDependencies = readOptionalStringArray(raw, 'registryDependencies');

  for (const pkg of dependencies) {
    if (
      !/^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*(@[a-z0-9^~.<>=*+-]+)?$/i.test(pkg)
    ) {
      throw new Error(`Security violation: invalid npm dependency name "${pkg}"`);
    }
  }

  const rawFiles = raw['files'];
  if (!Array.isArray(rawFiles) || rawFiles.length === 0) {
    throw new Error(`Invalid registry item "${name}": expected non-empty files[]`);
  }

  const files: RegistryFilePayload[] = rawFiles.map((entry: unknown) => {
    if (!isRecord(entry)) throw new Error(`Invalid file entry in "${name}"`);
    const path = assertString(entry, 'path');
    const target = typeof entry['target'] === 'string' ? entry['target'] : path;
    const fileType = assertString(entry, 'type');
    const content = assertString(entry, 'content');
    assertSafeRelativeTarget(path);
    assertSafeRelativeTarget(target);
    return { path, target, type: fileType, content };
  });

  return {
    ...(typeof raw['$schema'] === 'string' ? { $schema: raw['$schema'] } : {}),
    name,
    type,
    title,
    description,
    categories,
    dependencies,
    registryDependencies,
    files,
  };
}

export function parseRegistryIndex(raw: unknown): RegistryIndexPayload {
  if (!isRecord(raw) || !Array.isArray(raw['items'])) {
    throw new Error('Invalid registry index payload: expected object with items[]');
  }
  return {
    ...(typeof raw['$schema'] === 'string' ? { $schema: raw['$schema'] } : {}),
    name: typeof raw['name'] === 'string' ? raw['name'] : '@monarch',
    homepage: typeof raw['homepage'] === 'string' ? raw['homepage'] : '',
    items: raw['items'].map((entry) => parseRegistryItem(entry)),
  };
}
