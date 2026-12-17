'use client';

import { ChevronDown, ChevronRight, Clock, Copy, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { Fragment, useMemo, useState, type ReactNode } from 'react';

import { cn } from '../lib/cn.js';
import { Button } from './button.js';
import { Badge } from './feedback.js';
import { Input, SearchInput } from './input.js';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select.js';

/* ============================================================================
 * 1. DiffViewer — Unified & Split Code Diff Viewer
 * ============================================================================ */

export interface DiffLine {
  readonly kind: 'unchanged' | 'added' | 'removed';
  readonly text: string;
  readonly oldNumber: number | null;
  readonly newNumber: number | null;
}

export function computeLineDiff(before: string, after: string): readonly DiffLine[] {
  const oldLines = before.split('\n');
  const newLines = after.split('\n');
  const m = oldLines.length;
  const n = newLines.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      const row = dp[i];
      const nextRow = dp[i + 1];
      if (!row || !nextRow) continue;
      if (oldLines[i] === newLines[j]) {
        row[j] = (nextRow[j + 1] ?? 0) + 1;
      } else {
        row[j] = Math.max(nextRow[j] ?? 0, row[j + 1] ?? 0);
      }
    }
  }

  const out: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (oldLines[i] === newLines[j]) {
      out.push({ kind: 'unchanged', text: oldLines[i] ?? '', oldNumber: i + 1, newNumber: j + 1 });
      i += 1;
      j += 1;
    } else if ((dp[i + 1]?.[j] ?? 0) >= (dp[i]?.[j + 1] ?? 0)) {
      out.push({ kind: 'removed', text: oldLines[i] ?? '', oldNumber: i + 1, newNumber: null });
      i += 1;
    } else {
      out.push({ kind: 'added', text: newLines[j] ?? '', oldNumber: null, newNumber: j + 1 });
      j += 1;
    }
  }
  while (i < m) {
    out.push({ kind: 'removed', text: oldLines[i] ?? '', oldNumber: i + 1, newNumber: null });
    i += 1;
  }
  while (j < n) {
    out.push({ kind: 'added', text: newLines[j] ?? '', oldNumber: null, newNumber: j + 1 });
    j += 1;
  }
  return out;
}

export interface DiffViewerProps {
  readonly before: string;
  readonly after: string;
  readonly filename?: string;
  readonly defaultMode?: 'unified' | 'split';
  readonly className?: string;
}

export function DiffViewer({
  before,
  after,
  filename = 'config.ts',
  defaultMode = 'unified',
  className,
}: DiffViewerProps) {
  const [mode, setMode] = useState<'unified' | 'split'>(defaultMode);
  const diff = useMemo(() => computeLineDiff(before, after), [before, after]);
  const addedCount = diff.filter((l) => l.kind === 'added').length;
  const removedCount = diff.filter((l) => l.kind === 'removed').length;

  return (
    <section
      aria-label={`Diff viewer for ${filename}`}
      data-slot="diff-viewer"
      className={cn(className)}
    >
      <div data-slot="diff-header">
        <div data-slot="diff-meta">
          <span data-slot="diff-filename">{filename}</span>
          <Badge size="sm" variant="success">
            +{String(addedCount)}
          </Badge>
          <Badge size="sm" variant="destructive">
            -{String(removedCount)}
          </Badge>
        </div>
        <div role="group" aria-label="Diff view mode" data-slot="block-mode-tabs">
          <button
            type="button"
            data-slot="block-mode-tab"
            data-active={mode === 'unified' || undefined}
            aria-pressed={mode === 'unified'}
            onClick={() => {
              setMode('unified');
            }}
          >
            Unified
          </button>
          <button
            type="button"
            data-slot="block-mode-tab"
            data-active={mode === 'split' || undefined}
            aria-pressed={mode === 'split'}
            onClick={() => {
              setMode('split');
            }}
          >
            Split
          </button>
        </div>
      </div>

      {mode === 'unified' ? (
        <div data-slot="diff-body" role="region" aria-label="Unified diff">
          {diff.map((line, idx) => (
            <div key={idx} data-slot="diff-row" data-kind={line.kind}>
              <span data-slot="diff-num" className="mc-tabular-nums">
                {line.oldNumber ?? ''}
              </span>
              <span data-slot="diff-num" className="mc-tabular-nums">
                {line.newNumber ?? ''}
              </span>
              <span data-slot="diff-sign">
                {line.kind === 'added' ? '+' : line.kind === 'removed' ? '-' : ' '}
              </span>
              <code data-slot="diff-code">{line.text}</code>
            </div>
          ))}
        </div>
      ) : (
        <div data-slot="diff-split" role="region" aria-label="Split diff">
          <div>
            {diff
              .filter((l) => l.kind !== 'added')
              .map((line, idx) => (
                <div key={`old-${String(idx)}`} data-slot="diff-row" data-kind={line.kind}>
                  <span data-slot="diff-num" className="mc-tabular-nums">
                    {line.oldNumber ?? ''}
                  </span>
                  <span data-slot="diff-sign">{line.kind === 'removed' ? '-' : ' '}</span>
                  <code data-slot="diff-code">{line.text}</code>
                </div>
              ))}
          </div>
          <div>
            {diff
              .filter((l) => l.kind !== 'removed')
              .map((line, idx) => (
                <div key={`new-${String(idx)}`} data-slot="diff-row" data-kind={line.kind}>
                  <span data-slot="diff-num" className="mc-tabular-nums">
                    {line.newNumber ?? ''}
                  </span>
                  <span data-slot="diff-sign">{line.kind === 'added' ? '+' : ' '}</span>
                  <code data-slot="diff-code">{line.text}</code>
                </div>
              ))}
          </div>
        </div>
      )}
    </section>
  );
}

/* ============================================================================
 * 2. JsonViewer — Collapsible Interactive Object Inspector
 * ============================================================================ */

export interface JsonViewerProps {
  readonly data: unknown;
  readonly rootLabel?: string;
  readonly defaultExpandedDepth?: number;
  readonly className?: string;
}

function JsonNode({
  name,
  value,
  depth,
  defaultExpandedDepth,
  query,
}: {
  readonly name: string;
  readonly value: unknown;
  readonly depth: number;
  readonly defaultExpandedDepth: number;
  readonly query: string;
}) {
  const [open, setOpen] = useState(depth < defaultExpandedDepth);
  const isArray = Array.isArray(value);
  const isObject = typeof value === 'object' && value !== null;

  const primitiveText =
    value === null
      ? 'null'
      : typeof value === 'string'
        ? value
        : typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint'
          ? String(value)
          : typeof value === 'undefined'
            ? 'undefined'
            : '';

  const lowerQ = query.trim().toLowerCase();
  const isMatch =
    lowerQ.length > 0 &&
    (name.toLowerCase().includes(lowerQ) ||
      (!isObject && primitiveText.toLowerCase().includes(lowerQ)));

  if (!isObject) {
    const typeTag =
      value === null
        ? 'null'
        : typeof value === 'string'
          ? 'string'
          : typeof value === 'number'
            ? 'number'
            : typeof value === 'boolean'
              ? 'boolean'
              : 'other';

    return (
      <div
        data-slot="json-leaf"
        data-match={isMatch || undefined}
        style={{ paddingInlineStart: `${String(depth * 14)}px` }}
      >
        <span data-slot="json-key">{name}:</span>{' '}
        <span data-slot="json-val" data-type={typeTag}>
          {typeof value === 'string' ? `"${value}"` : primitiveText}
        </span>
      </div>
    );
  }

  const entries: readonly [string, unknown][] = isArray
    ? value.map((item, idx): [string, unknown] => [String(idx), item])
    : Object.entries(value);

  return (
    <div data-slot="json-branch">
      <button
        type="button"
        aria-expanded={open}
        data-slot="json-toggle"
        data-match={isMatch || undefined}
        style={{ paddingInlineStart: `${String(depth * 14)}px` }}
        onClick={() => {
          setOpen((prev) => !prev);
        }}
      >
        {open ? (
          <ChevronDown size={12} aria-hidden="true" />
        ) : (
          <ChevronRight size={12} aria-hidden="true" />
        )}
        <span data-slot="json-key">{name}</span>
        <span data-slot="json-summary">
          {isArray ? `[${String(entries.length)}]` : `{${String(entries.length)}}`}
        </span>
      </button>
      {open ? (
        <div>
          {entries.map(([k, v]) => (
            <JsonNode
              key={k}
              name={k}
              value={v}
              depth={depth + 1}
              defaultExpandedDepth={defaultExpandedDepth}
              query={query}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function JsonViewer({
  data,
  rootLabel = 'payload',
  defaultExpandedDepth = 2,
  className,
}: JsonViewerProps) {
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopy = (): void => {
    if (typeof navigator === 'undefined' || !('clipboard' in navigator)) return;
    void navigator.clipboard.writeText(JSON.stringify(data, null, 2)).then(
      () => {
        setCopied(true);
        window.setTimeout(() => {
          setCopied(false);
        }, 1500);
      },
      () => undefined,
    );
  };

  return (
    <section aria-label="JSON inspector" data-slot="json-viewer" className={cn(className)}>
      <div data-slot="json-toolbar">
        <div style={{ flex: 1, maxWidth: '16rem' }}>
          <SearchInput
            size="sm"
            value={query}
            onValueChange={setQuery}
            placeholder="Filter keys or values..."
            aria-label="Filter JSON keys or values"
          />
        </div>
        <Button
          size="sm"
          variant="outline"
          leftIcon={<Copy size={13} aria-hidden="true" />}
          onClick={handleCopy}
        >
          {copied ? 'Copied' : 'Copy JSON'}
        </Button>
      </div>
      <div data-slot="json-tree">
        <JsonNode
          name={rootLabel}
          value={data}
          depth={0}
          defaultExpandedDepth={defaultExpandedDepth}
          query={query}
        />
      </div>
    </section>
  );
}

/* ============================================================================
 * 3. KeyValueEditor — .env & HTTP Header Configuration Editor
 * ============================================================================ */

export interface KeyValuePair {
  readonly id: string;
  readonly key: string;
  readonly value: string;
  readonly secret?: boolean;
}

export interface KeyValueEditorProps {
  readonly pairs: readonly KeyValuePair[];
  readonly onChange: (next: readonly KeyValuePair[]) => void;
  readonly keyPlaceholder?: string;
  readonly valuePlaceholder?: string;
  readonly className?: string;
}

export function KeyValueEditor({
  pairs,
  onChange,
  keyPlaceholder = 'ENV_KEY',
  valuePlaceholder = 'value',
  className,
}: KeyValueEditorProps) {
  const [revealedIds, setRevealedIds] = useState<ReadonlySet<string>>(() => new Set());

  const updateRow = (id: string, patch: Partial<KeyValuePair>): void => {
    onChange(pairs.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const addRow = (): void => {
    const id = `kv-${String(Date.now())}-${String(pairs.length)}`;
    onChange([...pairs, { id, key: '', value: '', secret: false }]);
  };

  const removeRow = (id: string): void => {
    onChange(pairs.filter((p) => p.id !== id));
  };

  const toggleReveal = (id: string): void => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div data-slot="kv-editor" className={cn(className)}>
      {pairs.map((pair, idx) => {
        const masked = Boolean(pair.secret) && !revealedIds.has(pair.id);
        return (
          <div key={pair.id} data-slot="kv-row">
            <Input
              size="sm"
              aria-label={`Key ${String(idx + 1)}`}
              placeholder={keyPlaceholder}
              value={pair.key}
              onValueChange={(key) => {
                updateRow(pair.id, { key });
              }}
            />
            <Input
              size="sm"
              type={masked ? 'password' : 'text'}
              aria-label={`Value ${String(idx + 1)}`}
              placeholder={valuePlaceholder}
              value={pair.value}
              onValueChange={(value) => {
                updateRow(pair.id, { value });
              }}
            />
            {pair.secret ? (
              <Button
                size="sm"
                variant="outline"
                aria-label={
                  masked ? `Reveal ${pair.key || 'secret'}` : `Hide ${pair.key || 'secret'}`
                }
                onClick={() => {
                  toggleReveal(pair.id);
                }}
              >
                {masked ? (
                  <Eye size={13} aria-hidden="true" />
                ) : (
                  <EyeOff size={13} aria-hidden="true" />
                )}
              </Button>
            ) : null}
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Remove row ${String(idx + 1)}`}
              onClick={() => {
                removeRow(pair.id);
              }}
            >
              <Trash2 size={13} aria-hidden="true" />
            </Button>
          </div>
        );
      })}
      <div>
        <Button
          size="sm"
          variant="outline"
          leftIcon={<Plus size={13} aria-hidden="true" />}
          onClick={addRow}
        >
          Add Variable
        </Button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. CronBuilder — 5-Field Schedule Builder with Presets & Summary
 * ============================================================================ */

const CRON_PRESETS: readonly { readonly label: string; readonly expr: string }[] = [
  { label: 'Every 15 minutes', expr: '*/15 * * * *' },
  { label: 'Hourly (on the hour)', expr: '0 * * * *' },
  { label: 'Daily at 09:00', expr: '0 9 * * *' },
  { label: 'Weekdays at 09:00', expr: '0 9 * * 1-5' },
  { label: 'Weekly (Monday 00:00)', expr: '0 0 * * 1' },
];

export function describeCron(expr: string): string {
  const preset = CRON_PRESETS.find((p) => p.expr === expr.trim());
  if (preset) return preset.label;
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5)
    return 'Invalid cron expression (expected 5 fields: min hour dom mon dow).';
  const [min, hr, dom, mon, dow] = parts;
  return `Runs at minute ${min ?? '*'}, hour ${hr ?? '*'}, day ${dom ?? '*'}, month ${mon ?? '*'}, weekday ${dow ?? '*'}.`;
}

export interface CronBuilderProps {
  readonly value: string;
  readonly onValueChange: (expression: string) => void;
  readonly className?: string;
}

export function CronBuilder({ value, onValueChange, className }: CronBuilderProps) {
  const parts = value.trim().split(/\s+/);
  const fields = [
    { label: 'Minute', idx: 0, val: parts[0] ?? '0' },
    { label: 'Hour', idx: 1, val: parts[1] ?? '9' },
    { label: 'Day (Mo)', idx: 2, val: parts[2] ?? '*' },
    { label: 'Month', idx: 3, val: parts[3] ?? '*' },
    { label: 'Weekday', idx: 4, val: parts[4] ?? '*' },
  ] as const;

  const updateField = (idx: number, nextPart: string): void => {
    const arr = [
      parts[0] ?? '0',
      parts[1] ?? '9',
      parts[2] ?? '*',
      parts[3] ?? '*',
      parts[4] ?? '*',
    ];
    arr[idx] = nextPart.trim() || '*';
    onValueChange(arr.join(' '));
  };

  const valid = parts.length === 5 && parts.every((p) => /^[0-9*/,-]+$/.test(p));

  return (
    <section
      aria-label="Cron expression builder"
      data-slot="cron-builder"
      className={cn(className)}
    >
      <div data-slot="block-header-row">
        <div data-slot="block-icon-title">
          <Clock size={15} aria-hidden="true" />
          <span className="font-mono text-xs font-semibold">{value}</span>
        </div>
        <div style={{ minWidth: '12rem' }}>
          <Select
            value={CRON_PRESETS.some((p) => p.expr === value.trim()) ? value.trim() : ''}
            onValueChange={onValueChange}
          >
            <SelectTrigger aria-label="Cron schedule preset">
              <SelectValue placeholder="Choose preset..." />
            </SelectTrigger>
            <SelectContent>
              {CRON_PRESETS.map((p) => (
                <SelectItem key={p.expr} value={p.expr}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div data-slot="cron-grid">
        {fields.map((f) => (
          <label key={f.label} className="flex flex-col gap-1 text-xs">
            <span className="text-[var(--mc-muted-foreground)]">{f.label}</span>
            <Input
              size="sm"
              aria-label={`Cron ${f.label}`}
              value={f.val}
              onValueChange={(v) => {
                updateField(f.idx, v);
              }}
            />
          </label>
        ))}
      </div>

      <div data-slot="cron-summary" data-valid={valid ? 'true' : 'false'}>
        <Badge size="sm" variant={valid ? 'success' : 'destructive'}>
          {valid ? 'Valid' : 'Invalid'}
        </Badge>
        <span>{describeCron(value)}</span>
      </div>
    </section>
  );
}

/* ============================================================================
 * 5. MarkdownRenderer — Zero-HTML-Injection Safe React Markdown Renderer
 * ============================================================================ */

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim().toLowerCase();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('#')
  );
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = pattern.exec(text);
  let keyIdx = 0;

  while (match !== null) {
    if (match.index > lastIndex) {
      tokens.push(
        <Fragment key={`t-${String(keyIdx++)}`}>{text.slice(lastIndex, match.index)}</Fragment>,
      );
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(<strong key={`b-${String(keyIdx++)}`}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code key={`c-${String(keyIdx++)}`} data-slot="inline-code">
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const label = linkMatch[1] ?? '';
        const href = linkMatch[2] ?? '';
        if (isSafeUrl(href)) {
          tokens.push(
            <a
              key={`a-${String(keyIdx++)}`}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel={href.startsWith('http') ? 'noreferrer' : undefined}
              data-slot="md-link"
            >
              {label}
            </a>,
          );
        } else {
          tokens.push(<span key={`u-${String(keyIdx++)}`}>{label}</span>);
        }
      }
    }
    lastIndex = match.index + token.length;
    match = pattern.exec(text);
  }
  if (lastIndex < text.length) {
    tokens.push(<Fragment key={`e-${String(keyIdx)}`}>{text.slice(lastIndex)}</Fragment>);
  }
  return tokens;
}

export interface MarkdownRendererProps {
  readonly content: string;
  readonly className?: string;
}

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  const blocks = useMemo(() => {
    const lines = content.split('\n');
    const elements: ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i] ?? '';
      if (line.startsWith('```')) {
        const codeLines: string[] = [];
        i += 1;
        while (i < lines.length && !(lines[i] ?? '').startsWith('```')) {
          codeLines.push(lines[i] ?? '');
          i += 1;
        }
        elements.push(
          <pre key={`pre-${String(i)}`} data-slot="code-block">
            <code>{codeLines.join('\n')}</code>
          </pre>,
        );
        i += 1;
        continue;
      }

      if (line.startsWith('### ')) {
        elements.push(
          <div key={`h3-${String(i)}`} data-slot="md-h3">
            {renderInlineMarkdown(line.slice(4))}
          </div>,
        );
      } else if (line.startsWith('## ')) {
        elements.push(
          <div key={`h2-${String(i)}`} data-slot="md-h2">
            {renderInlineMarkdown(line.slice(3))}
          </div>,
        );
      } else if (line.startsWith('# ')) {
        elements.push(
          <div key={`h1-${String(i)}`} data-slot="md-h1">
            {renderInlineMarkdown(line.slice(2))}
          </div>,
        );
      } else if (line.startsWith('> ')) {
        elements.push(
          <blockquote key={`q-${String(i)}`} data-slot="blockquote">
            {renderInlineMarkdown(line.slice(2))}
          </blockquote>,
        );
      } else if (line.startsWith('- ')) {
        const listItems: string[] = [];
        while (i < lines.length && (lines[i] ?? '').startsWith('- ')) {
          listItems.push((lines[i] ?? '').slice(2));
          i += 1;
        }
        elements.push(
          <ul key={`ul-${String(i)}`} data-slot="md-list">
            {listItems.map((item, idx) => (
              <li key={idx}>{renderInlineMarkdown(item)}</li>
            ))}
          </ul>,
        );
        continue;
      } else if (line.trim().length > 0) {
        elements.push(
          <p key={`p-${String(i)}`} data-slot="md-p">
            {renderInlineMarkdown(line)}
          </p>,
        );
      }
      i += 1;
    }
    return elements;
  }, [content]);

  return (
    <div data-slot="markdown-renderer" className={cn(className)}>
      {blocks}
    </div>
  );
}
