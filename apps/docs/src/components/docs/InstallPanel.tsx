import { useState } from 'react';

import { REGISTRY_ITEM_MAP } from '@/generated/registry-data';
import { useDocsPreferences, type PackageManager } from '@/providers/docs-preferences';
import { CodeBlock } from '../shared/CodeBlock';

type InstallMethod = 'shadcn' | 'monarch' | 'package' | 'manual';

const PMS: readonly PackageManager[] = ['pnpm', 'npm', 'yarn', 'bun'];

function execPrefix(pm: PackageManager): string {
  switch (pm) {
    case 'pnpm':
      return 'pnpm dlx';
    case 'yarn':
      return 'npx';
    case 'bun':
      return 'bunx --bun';
    case 'npm':
      return 'npx';
  }
}

function addCmd(pm: PackageManager, pkgs: readonly string[]): string {
  const list = pkgs.join(' ');
  return pm === 'npm' ? `npm install ${list}` : `${pm} add ${list}`;
}

export function InstallPanel(props: { readonly componentName: string }) {
  const { componentName } = props;
  const { packageManager, setPackageManager } = useDocsPreferences();
  const [method, setMethod] = useState<InstallMethod>('shadcn');
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);

  const item = REGISTRY_ITEM_MAP[componentName];
  const npmDeps = item ? item.dependencies : [];
  const files = item ? item.files : [];
  const activeFile = files[selectedFileIdx] ?? files[0];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex flex-wrap gap-1 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-muted)] p-1"
          role="tablist"
          aria-label="Installation method"
        >
          {(
            [
              ['shadcn', 'shadcn CLI'],
              ['monarch', 'Monarch CLI'],
              ['package', 'Package Import'],
              ['manual', 'Manual'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={method === key}
              onClick={() => {
                setMethod(key);
              }}
              className={`mc-focus-ring min-h-9 rounded-[var(--mc-radius-xs)] px-3 text-xs font-semibold transition-colors ${
                method === key
                  ? 'bg-[var(--mc-primary)] text-[var(--mc-primary-foreground)]'
                  : 'text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div
          className="inline-flex gap-1 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] p-1"
          role="group"
          aria-label="Package manager"
        >
          {PMS.map((pm) => (
            <button
              key={pm}
              type="button"
              aria-pressed={packageManager === pm}
              onClick={() => {
                setPackageManager(pm);
              }}
              className={`mc-focus-ring min-h-8 rounded-[var(--mc-radius-xs)] px-2.5 font-mono text-xs transition-colors ${
                packageManager === pm
                  ? 'bg-[var(--mc-secondary)] font-bold text-[var(--mc-primary)]'
                  : 'text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)]'
              }`}
            >
              {pm}
            </button>
          ))}
        </div>
      </div>

      {method === 'shadcn' ? (
        <div className="flex flex-col gap-2">
          <CodeBlock
            language="bash"
            filename="Install via official shadcn CLI"
            code={`${execPrefix(packageManager)} shadcn@latest add @monarch/${componentName}`}
          />
          <p className="text-xs text-[var(--mc-muted-foreground)]">
            Configure <code className="font-mono">@monarch</code> in{' '}
            <code className="font-mono">components.json</code> pointing to{' '}
            <code className="font-mono">&lt;your-registry-host&gt;/r/&#123;name&#125;.json</code>,
            or pass the direct JSON endpoint{' '}
            <code className="font-mono">/r/{componentName}.json</code>.
          </p>
        </div>
      ) : null}

      {method === 'monarch' ? (
        <CodeBlock
          language="bash"
          filename="Install via Monarch CLI (after publishing or via local workspace)"
          code={`${execPrefix(packageManager)} monarch-ui@latest add ${componentName}`}
        />
      ) : null}

      {method === 'package' ? (
        <div className="flex flex-col gap-2">
          <CodeBlock
            language="bash"
            filename="Install workspace / npm packages (once published)"
            code={addCmd(packageManager, ['@monarch/core', '@monarch/react'])}
          />
          <CodeBlock
            language="tsx"
            filename="Import in React"
            code={`import '@monarch/core/styles.css';\nimport '@monarch/react/styles.css';\nimport { MonarchProvider } from '@monarch/react';`}
          />
        </div>
      ) : null}

      {method === 'manual' ? (
        <div className="flex flex-col gap-3">
          {npmDeps.length > 0 ? (
            <CodeBlock
              language="bash"
              filename="1. Install peer dependencies"
              code={addCmd(packageManager, npmDeps)}
            />
          ) : null}
          {files.length > 1 ? (
            <div className="flex flex-wrap gap-1.5">
              {files.map((f, idx) => (
                <button
                  key={f.target}
                  type="button"
                  onClick={() => {
                    setSelectedFileIdx(idx);
                  }}
                  className={`mc-focus-ring rounded border px-2.5 py-1 font-mono text-xs ${
                    idx === selectedFileIdx
                      ? 'border-[var(--mc-primary)] bg-[var(--mc-secondary)] text-[var(--mc-primary)]'
                      : 'border-[var(--mc-border)] text-[var(--mc-muted-foreground)]'
                  }`}
                >
                  {f.target}
                </button>
              ))}
            </div>
          ) : null}
          {activeFile ? (
            <CodeBlock
              language={activeFile.target.endsWith('.css') ? 'css' : 'tsx'}
              filename={`src/${activeFile.target}`}
              code={activeFile.content}
              collapsible
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
