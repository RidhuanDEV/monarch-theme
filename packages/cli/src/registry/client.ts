import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import {
  parseRegistryIndex,
  parseRegistryItem,
  type RegistryIndexPayload,
  type RegistryItemPayload,
} from '../schemas/registry.js';

export interface RegistryClient {
  fetchIndex(): Promise<RegistryIndexPayload>;
  fetchItem(name: string): Promise<RegistryItemPayload>;
}

function normalizeItemName(rawName: string): string {
  return rawName.startsWith('@monarch/') ? rawName.slice('@monarch/'.length) : rawName;
}

export function createRegistryClient(registrySource: string): RegistryClient {
  const isHttp = /^https?:\/\//i.test(registrySource);

  const loadJson = async (relativeFile: string): Promise<unknown> => {
    if (isHttp) {
      const base = registrySource.replace(/\/+$/, '');
      const url = `${base}/${relativeFile}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Registry fetch failed (${String(response.status)}) for ${url}`);
      }
      return response.json();
    }

    const dir = resolve(registrySource);
    const full = join(dir, relativeFile);
    if (!existsSync(full)) {
      throw new Error(`Registry file not found: ${full}`);
    }
    return JSON.parse(readFileSync(full, 'utf8'));
  };

  return {
    async fetchIndex(): Promise<RegistryIndexPayload> {
      const raw = await loadJson('registry.json');
      return parseRegistryIndex(raw);
    },

    async fetchItem(rawName: string): Promise<RegistryItemPayload> {
      const name = normalizeItemName(rawName);
      if (!/^[a-z0-9-]+$/.test(name)) {
        throw new Error(`Invalid component name: "${rawName}"`);
      }
      const raw = await loadJson(`${name}.json`);
      return parseRegistryItem(raw);
    },
  };
}
