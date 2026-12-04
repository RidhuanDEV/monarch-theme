import {
  Check,
  Copy,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  RotateCcw,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

import { useMonarch } from '@monarch/react';

import { CodeBlock } from '../shared/CodeBlock';

type PreviewTab = 'preview' | 'code';
type ViewportSize = 'desktop' | 'tablet' | 'mobile';
type ScopedTheme = 'inherit' | 'dark' | 'light';

export interface ComponentPreviewProps {
  readonly title: string;
  readonly code: string;
  readonly filename?: string;
  readonly controls?: ReactNode;
  readonly children: ReactNode;
}

const VIEWPORT_WIDTH: Record<ViewportSize, string> = {
  desktop: 'w-full',
  tablet: 'w-full max-w-[768px]',
  mobile: 'w-full max-w-[390px]',
};

export function ComponentPreview(props: ComponentPreviewProps) {
  const { title, code, filename, controls, children } = props;
  const monarch = useMonarch();

  const [tab, setTab] = useState<PreviewTab>('preview');
  const [viewport, setViewport] = useState<ViewportSize>('desktop');
  const [scopedTheme, setScopedTheme] = useState<ScopedTheme>('inherit');
  const [resetCounter, setResetCounter] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!fullscreen) return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setFullscreen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [fullscreen]);

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      setCopied(false);
    }
  };

  const themeAttr = scopedTheme === 'inherit' ? undefined : scopedTheme;

  return (
    <section
      aria-label={title}
      className={
        fullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-[var(--mc-background)] p-4 sm:p-6'
          : 'overflow-hidden rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)]'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--mc-border)] bg-[var(--mc-muted)]/60 px-3 py-2">
        <div className="flex items-center gap-1" role="tablist" aria-label={`${title} view`}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'preview'}
            onClick={() => {
              setTab('preview');
            }}
            className={`mc-focus-ring min-h-8 rounded-[var(--mc-radius-xs)] px-3 text-xs font-semibold transition-colors ${
              tab === 'preview'
                ? 'bg-[var(--mc-primary)] text-[var(--mc-primary-foreground)]'
                : 'text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)]'
            }`}
          >
            Preview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'code'}
            onClick={() => {
              setTab('code');
            }}
            className={`mc-focus-ring min-h-8 rounded-[var(--mc-radius-xs)] px-3 text-xs font-semibold transition-colors ${
              tab === 'code'
                ? 'bg-[var(--mc-primary)] text-[var(--mc-primary-foreground)]'
                : 'text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)]'
            }`}
          >
            Code
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {tab === 'preview' ? (
            <>
              <div
                className="hidden items-center gap-0.5 rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-surface)] p-0.5 sm:inline-flex"
                role="group"
                aria-label="Preview viewport width"
              >
                {(
                  [
                    ['desktop', 'Desktop viewport', Monitor],
                    ['tablet', 'Tablet viewport', Tablet],
                    ['mobile', 'Mobile viewport', Smartphone],
                  ] as const
                ).map(([size, label, Icon]) => (
                  <button
                    key={size}
                    type="button"
                    aria-label={label}
                    aria-pressed={viewport === size}
                    onClick={() => {
                      setViewport(size);
                    }}
                    className={`mc-focus-ring inline-flex h-7 w-7 items-center justify-center rounded-[var(--mc-radius-xs)] transition-colors ${
                      viewport === size
                        ? 'bg-[var(--mc-secondary)] text-[var(--mc-primary)]'
                        : 'text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)]'
                    }`}
                  >
                    <Icon size={14} aria-hidden="true" />
                  </button>
                ))}
              </div>

              <button
                type="button"
                aria-label={`Preview theme: ${scopedTheme}`}
                title={`Preview theme: ${scopedTheme}`}
                onClick={() => {
                  setScopedTheme((prev) =>
                    prev === 'inherit' ? 'dark' : prev === 'dark' ? 'light' : 'inherit',
                  );
                }}
                className="mc-focus-ring inline-flex h-8 items-center gap-1 rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-surface)] px-2 text-xs font-medium text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)]"
              >
                {scopedTheme === 'light' ? (
                  <Sun size={13} aria-hidden="true" />
                ) : (
                  <Moon size={13} aria-hidden="true" />
                )}
                <span className="capitalize">{scopedTheme}</span>
              </button>

              <button
                type="button"
                aria-label="Toggle preview VFX"
                aria-pressed={monarch.vfxEnabled}
                onClick={() => {
                  monarch.setVfxEnabled(!monarch.vfxEnabled);
                }}
                className={`mc-focus-ring inline-flex h-8 items-center gap-1 rounded-[var(--mc-radius-xs)] border px-2 text-xs font-medium transition-colors ${
                  monarch.vfxEnabled
                    ? 'border-[var(--mc-primary)]/40 bg-[var(--mc-secondary)] text-[var(--mc-primary)]'
                    : 'border-[var(--mc-border)] bg-[var(--mc-surface)] text-[var(--mc-muted-foreground)]'
                }`}
              >
                <Sparkles size={13} aria-hidden="true" />
                <span>VFX</span>
              </button>

              <button
                type="button"
                aria-label="Toggle preview SFX"
                aria-pressed={monarch.sfxEnabled}
                onClick={() => {
                  monarch.setSfxEnabled(!monarch.sfxEnabled);
                }}
                className={`mc-focus-ring inline-flex h-8 items-center gap-1 rounded-[var(--mc-radius-xs)] border px-2 text-xs font-medium transition-colors ${
                  monarch.sfxEnabled
                    ? 'border-[var(--mc-accent)]/50 bg-[var(--mc-secondary)] text-[var(--mc-accent)]'
                    : 'border-[var(--mc-border)] bg-[var(--mc-surface)] text-[var(--mc-muted-foreground)]'
                }`}
              >
                {monarch.sfxEnabled ? (
                  <Volume2 size={13} aria-hidden="true" />
                ) : (
                  <VolumeX size={13} aria-hidden="true" />
                )}
                <span>SFX</span>
              </button>

              <button
                type="button"
                aria-label="Reset preview"
                title="Reset preview"
                onClick={() => {
                  setResetCounter((c) => c + 1);
                }}
                className="mc-focus-ring inline-flex h-8 w-8 items-center justify-center rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-surface)] text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)]"
              >
                <RotateCcw size={13} aria-hidden="true" />
              </button>
            </>
          ) : null}

          <button
            type="button"
            aria-label="Copy example code"
            onClick={() => {
              void handleCopy();
            }}
            className="mc-focus-ring inline-flex h-8 items-center gap-1 rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-surface)] px-2.5 text-xs font-medium text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)]"
          >
            {copied ? (
              <>
                <Check size={13} aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy size={13} aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            aria-label={fullscreen ? 'Exit fullscreen preview' : 'Open fullscreen preview'}
            onClick={() => {
              setFullscreen((prev) => !prev);
            }}
            className="mc-focus-ring inline-flex h-8 w-8 items-center justify-center rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-surface)] text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)]"
          >
            {fullscreen ? (
              <Minimize2 size={13} aria-hidden="true" />
            ) : (
              <Maximize2 size={13} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {tab === 'preview' ? (
        <div className={fullscreen ? 'flex flex-1 flex-col overflow-auto' : ''}>
          <div className="flex flex-1 justify-center bg-[var(--mc-background)]/60 p-4 sm:p-8">
            <div
              key={resetCounter}
              data-theme={themeAttr}
              className={`${VIEWPORT_WIDTH[viewport]} flex min-h-[180px] flex-wrap items-center justify-center gap-3 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-background)] p-6 text-[var(--mc-foreground)] transition-[max-width] duration-200`}
            >
              {children}
            </div>
          </div>
          {controls ? (
            <div className="border-t border-[var(--mc-border)] bg-[var(--mc-surface)] px-4 py-3">
              {controls}
            </div>
          ) : null}
        </div>
      ) : (
        <div className={fullscreen ? 'flex-1 overflow-auto p-4' : 'p-3'}>
          <CodeBlock code={code} language="tsx" filename={filename ?? `${title}.tsx`} />
        </div>
      )}
    </section>
  );
}
