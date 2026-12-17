import { Check, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { HighlighterCore } from 'shiki/core';

import { useMonarch } from '@monarch/react';

export interface CodeBlockProps {
  readonly code: string;
  readonly language?: 'tsx' | 'ts' | 'bash' | 'css' | 'json';
  readonly filename?: string;
  readonly collapsible?: boolean;
  readonly maxCollapsedLines?: number;
}

let highlighterPromise: Promise<HighlighterCore> | null = null;

function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
    ]).then(([core, jsEngine]) =>
      core.createHighlighterCore({
        themes: [import('shiki/themes/github-dark.mjs'), import('shiki/themes/github-light.mjs')],
        langs: [
          import('shiki/langs/tsx.mjs'),
          import('shiki/langs/ts.mjs'),
          import('shiki/langs/bash.mjs'),
          import('shiki/langs/css.mjs'),
          import('shiki/langs/json.mjs'),
        ],
        engine: jsEngine.createJavaScriptRegexEngine(),
      }),
    );
  }
  return highlighterPromise;
}

export function CodeBlock(props: CodeBlockProps) {
  const { code, language = 'tsx', filename, collapsible = false, maxCollapsedLines = 20 } = props;

  const { resolvedTheme } = useMonarch();
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(!collapsible);
  const [highlightedHtml, setHighlightedHtml] = useState<string | null>(null);

  const trimmed = code.trimEnd();
  const lineCount = trimmed.split('\n').length;
  const needsCollapse = collapsible && lineCount > maxCollapsedLines;

  // Fine-grained lazy Shiki highlighter (JS regex engine, 5 grammars, 0 WASM).
  useEffect(() => {
    let active = true;
    const themeName = resolvedTheme === 'light' ? 'github-light' : 'github-dark';

    void getHighlighter()
      .then((highlighter) =>
        highlighter.codeToHtml(trimmed, {
          lang: language,
          theme: themeName,
        }),
      )
      .then((html) => {
        if (active) setHighlightedHtml(html);
      })
      .catch(() => {
        if (active) setHighlightedHtml(null);
      });

    return () => {
      active = false;
    };
  }, [trimmed, language, resolvedTheme]);

  const handleCopy = (): void => {
    void navigator.clipboard.writeText(trimmed).then(
      () => {
        setCopied(true);
        window.setTimeout(() => {
          setCopied(false);
        }, 1600);
      },
      () => undefined,
    );
  };

  return (
    <div className="overflow-hidden rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)]">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--mc-border)] bg-[var(--mc-muted)] px-3 py-2 text-xs">
        <div className="flex items-center gap-2 font-mono text-[var(--mc-muted-foreground)]">
          {filename ? (
            <span className="font-semibold text-[var(--mc-foreground)]">{filename}</span>
          ) : null}
          <span className="rounded border border-[var(--mc-border)] px-1.5 py-0.5 uppercase">
            {language}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Copied code' : 'Copy code'}
          className="mc-focus-ring inline-flex min-h-8 items-center gap-1.5 rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-surface)] px-2.5 text-xs font-medium text-[var(--mc-foreground)] transition-colors hover:border-[var(--mc-primary)]"
        >
          {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      <div
        className={`relative overflow-x-auto ${needsCollapse && !expanded ? 'max-h-72 overflow-y-hidden' : ''}`}
      >
        {highlightedHtml ? (
          <div className="shiki-wrap" dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
        ) : (
          <pre className="m-0 overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-[var(--mc-foreground)]">
            <code>{trimmed}</code>
          </pre>
        )}

        {needsCollapse && !expanded ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[var(--mc-surface)] to-transparent" />
        ) : null}
      </div>

      {needsCollapse ? (
        <div className="border-t border-[var(--mc-border)] bg-[var(--mc-muted)] px-3 py-1.5 text-center">
          <button
            type="button"
            onClick={() => {
              setExpanded((prev) => !prev);
            }}
            className="mc-focus-ring inline-flex items-center gap-1 text-xs font-medium text-[var(--mc-primary)] hover:underline"
          >
            {expanded ? (
              <>
                <ChevronUp size={14} aria-hidden="true" /> Collapse source ({lineCount} lines)
              </>
            ) : (
              <>
                <ChevronDown size={14} aria-hidden="true" /> Expand full source ({lineCount} lines)
              </>
            )}
          </button>
        </div>
      ) : null}
    </div>
  );
}
