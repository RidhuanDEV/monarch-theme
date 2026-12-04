import { Check, Copy, Download, RotateCcw, Save } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@monarch/react';

import { CodeBlock } from '@/components/shared/CodeBlock';
import { DocsLayout } from '@/layouts/DocsLayout';

interface ThemeConfig {
  readonly presetName: string;
  readonly baseMode: 'dark' | 'light';
  readonly background: string;
  readonly surface: string;
  readonly foreground: string;
  readonly primary: string;
  readonly primaryForeground: string;
  readonly accent: string;
  readonly border: string;
  readonly radiusPx: number;
  readonly fontFamily: string;
  readonly glowIntensity: number;
  readonly motionDurationMs: number;
  readonly vfxIntensity: number;
}

const STORAGE_KEY = 'monarch-docs-custom-theme-v1';

const FONT_OPTIONS: readonly { readonly label: string; readonly value: string }[] = [
  {
    label: 'Inter + Space Grotesk (Default)',
    value: "'Inter', system-ui, -apple-system, sans-serif",
  },
  {
    label: 'System UI Sans',
    value: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  {
    label: 'JetBrains Mono HUD',
    value: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
  },
];

const PRESETS: readonly ThemeConfig[] = [
  {
    presetName: 'Monarch Dark',
    baseMode: 'dark',
    background: '#050811',
    surface: '#0c1222',
    foreground: '#f1f5f9',
    primary: '#38bdf8',
    primaryForeground: '#04121f',
    accent: '#818cf8',
    border: '#1e293b',
    radiusPx: 8,
    fontFamily: FONT_OPTIONS[0]?.value ?? 'system-ui, sans-serif',
    glowIntensity: 0.45,
    motionDurationMs: 180,
    vfxIntensity: 1,
  },
  {
    presetName: 'Monarch Light',
    baseMode: 'light',
    background: '#f8fafc',
    surface: '#ffffff',
    foreground: '#0f172a',
    primary: '#0284c7',
    primaryForeground: '#ffffff',
    accent: '#4f46e5',
    border: '#cbd5e1',
    radiusPx: 8,
    fontFamily: FONT_OPTIONS[0]?.value ?? 'system-ui, sans-serif',
    glowIntensity: 0.2,
    motionDurationMs: 180,
    vfxIntensity: 0.85,
  },
  {
    presetName: 'Abyss',
    baseMode: 'dark',
    background: '#03040a',
    surface: '#0b0e1f',
    foreground: '#eef2ff',
    primary: '#a78bfa',
    primaryForeground: '#090418',
    accent: '#38bdf8',
    border: '#27294b',
    radiusPx: 6,
    fontFamily: FONT_OPTIONS[0]?.value ?? 'system-ui, sans-serif',
    glowIntensity: 0.65,
    motionDurationMs: 160,
    vfxIntensity: 1.25,
  },
  {
    presetName: 'Emerald',
    baseMode: 'dark',
    background: '#04100d',
    surface: '#091c17',
    foreground: '#ecfdf5',
    primary: '#34d399',
    primaryForeground: '#021710',
    accent: '#2dd4bf',
    border: '#17382e',
    radiusPx: 10,
    fontFamily: FONT_OPTIONS[0]?.value ?? 'system-ui, sans-serif',
    glowIntensity: 0.4,
    motionDurationMs: 200,
    vfxIntensity: 1,
  },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function loadSavedTheme(): ThemeConfig {
  const fallback = PRESETS[0];
  if (!fallback) {
    throw new Error('Default theme preset missing.');
  }
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return fallback;
    const baseMode = parsed.baseMode === 'light' ? 'light' : 'dark';
    return {
      presetName: typeof parsed.presetName === 'string' ? parsed.presetName : fallback.presetName,
      baseMode,
      background: typeof parsed.background === 'string' ? parsed.background : fallback.background,
      surface: typeof parsed.surface === 'string' ? parsed.surface : fallback.surface,
      foreground: typeof parsed.foreground === 'string' ? parsed.foreground : fallback.foreground,
      primary: typeof parsed.primary === 'string' ? parsed.primary : fallback.primary,
      primaryForeground:
        typeof parsed.primaryForeground === 'string'
          ? parsed.primaryForeground
          : fallback.primaryForeground,
      accent: typeof parsed.accent === 'string' ? parsed.accent : fallback.accent,
      border: typeof parsed.border === 'string' ? parsed.border : fallback.border,
      radiusPx: typeof parsed.radiusPx === 'number' ? parsed.radiusPx : fallback.radiusPx,
      fontFamily: typeof parsed.fontFamily === 'string' ? parsed.fontFamily : fallback.fontFamily,
      glowIntensity:
        typeof parsed.glowIntensity === 'number' ? parsed.glowIntensity : fallback.glowIntensity,
      motionDurationMs:
        typeof parsed.motionDurationMs === 'number'
          ? parsed.motionDurationMs
          : fallback.motionDurationMs,
      vfxIntensity:
        typeof parsed.vfxIntensity === 'number' ? parsed.vfxIntensity : fallback.vfxIntensity,
    };
  } catch {
    return fallback;
  }
}

export function ThemePlaygroundPage() {
  const [config, setConfig] = useState<ThemeConfig>(loadSavedTheme);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const previewRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = previewRef.current;
    if (!node) return;
    node.style.setProperty('--mc-background', config.background);
    node.style.setProperty('--mc-surface', config.surface);
    node.style.setProperty('--mc-surface-elevated', config.surface);
    node.style.setProperty('--mc-foreground', config.foreground);
    node.style.setProperty('--mc-primary', config.primary);
    node.style.setProperty('--mc-primary-foreground', config.primaryForeground);
    node.style.setProperty('--mc-accent', config.accent);
    node.style.setProperty('--mc-border', config.border);
    node.style.setProperty('--mc-ring', config.primary);
    node.style.setProperty('--mc-radius', `${String(config.radiusPx)}px`);
    node.style.setProperty('--mc-font-sans', config.fontFamily);
    node.style.setProperty('--mc-glow-color', config.primary);
    node.style.setProperty('--mc-glow-intensity', String(config.glowIntensity));
    node.style.setProperty('--mc-vfx-primary', config.primary);
    node.style.setProperty('--mc-vfx-secondary', config.accent);
    node.style.setProperty('--mc-duration-normal', `${String(config.motionDurationMs)}ms`);
  }, [config]);

  const generatedCss = useMemo(() => {
    const selector =
      config.baseMode === 'light' ? '[data-theme="light"]' : ':root, [data-theme="dark"]';
    return `/* Generated by Monarch Theme Playground (${config.presetName}) */
${selector} {
  --mc-background: ${config.background};
  --mc-surface: ${config.surface};
  --mc-surface-elevated: ${config.surface};
  --mc-foreground: ${config.foreground};
  --mc-primary: ${config.primary};
  --mc-primary-foreground: ${config.primaryForeground};
  --mc-accent: ${config.accent};
  --mc-border: ${config.border};
  --mc-ring: ${config.primary};
  --mc-radius: ${String(config.radiusPx)}px;
  --mc-font-sans: ${config.fontFamily};
  --mc-glow-color: ${config.primary};
  --mc-glow-intensity: ${config.glowIntensity.toFixed(2)};
  --mc-vfx-primary: ${config.primary};
  --mc-vfx-secondary: ${config.accent};
  --mc-duration-normal: ${String(config.motionDurationMs)}ms;
  /* Recommended MonarchProvider vfxIntensity prop: ${config.vfxIntensity.toFixed(2)} */
}`;
  }, [config]);

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(generatedCss);
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = (): void => {
    const blob = new Blob([generatedCss], { type: 'text/css;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'monarch-custom.css';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleSave = (): void => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      setSavedNotice(true);
      window.setTimeout(() => {
        setSavedNotice(false);
      }, 1800);
    } catch {
      setSavedNotice(false);
    }
  };

  const handleReset = (): void => {
    const initial = PRESETS[0];
    if (initial) {
      setConfig(initial);
    }
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  const updateColor = (
    key: 'background' | 'surface' | 'foreground' | 'primary' | 'accent' | 'border',
    value: string,
  ): void => {
    setConfig((prev) => ({ ...prev, presetName: 'Custom', [key]: value }));
  };

  return (
    <DocsLayout>
      <div className="mx-auto flex max-w-6xl flex-col gap-8 pb-12">
        <header className="flex flex-col gap-2 border-b border-[var(--mc-border)] pb-6">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--mc-primary)]">
            Design System
          </p>
          <h1 className="font-[var(--mc-font-display)] text-3xl font-bold text-[var(--mc-foreground)] sm:text-4xl">
            Theme Playground
          </h1>
          <p className="text-sm text-[var(--mc-muted-foreground)]">
            Tune semantic <code className="font-mono">--mc-*</code> tokens live, preview real{' '}
            <code className="font-mono">@monarch/react</code> components, and export ready-to-paste
            CSS variables.
          </p>
        </header>

        {/* Presets */}
        <section aria-label="Theme presets" className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--mc-muted-foreground)]">
            Presets:
          </span>
          {PRESETS.map((preset) => (
            <button
              key={preset.presetName}
              type="button"
              aria-pressed={config.presetName === preset.presetName}
              onClick={() => {
                setConfig(preset);
              }}
              className={`mc-focus-ring inline-flex min-h-9 items-center gap-2 rounded-[var(--mc-radius)] border px-3 text-xs font-semibold transition-colors ${
                config.presetName === preset.presetName
                  ? 'border-[var(--mc-primary)] bg-[var(--mc-secondary)] text-[var(--mc-primary)]'
                  : 'border-[var(--mc-border)] bg-[var(--mc-surface)] text-[var(--mc-foreground)] hover:border-[var(--mc-primary)]'
              }`}
            >
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full border border-white/20"
                style={{ backgroundColor: preset.primary }}
              />
              <span>{preset.presetName}</span>
            </button>
          ))}
        </section>

        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          {/* Controls */}
          <section
            aria-label="Theme controls"
            className="flex flex-col gap-5 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] p-5"
          >
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  ['background', 'Background'],
                  ['surface', 'Surface'],
                  ['foreground', 'Foreground'],
                  ['primary', 'Primary'],
                  ['accent', 'Accent'],
                  ['border', 'Border'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex flex-col gap-1 text-xs">
                  <span className="font-medium text-[var(--mc-muted-foreground)]">{label}</span>
                  <div className="flex items-center gap-2 rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-background)] px-2 py-1.5">
                    <input
                      type="color"
                      aria-label={`${label} color`}
                      value={config[key]}
                      onChange={(e) => {
                        updateColor(key, e.target.value);
                      }}
                      className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-[11px] text-[var(--mc-foreground)]">
                      {config[key]}
                    </span>
                  </div>
                </label>
              ))}
            </div>

            <label className="flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between">
                <span className="font-medium text-[var(--mc-muted-foreground)]">Border Radius</span>
                <span className="font-mono text-[var(--mc-foreground)]">{config.radiusPx}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={16}
                step={1}
                value={config.radiusPx}
                onChange={(e) => {
                  setConfig((prev) => ({
                    ...prev,
                    presetName: 'Custom',
                    radiusPx: Number(e.target.value),
                  }));
                }}
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs">
              <span className="font-medium text-[var(--mc-muted-foreground)]">Font Stack</span>
              <select
                value={config.fontFamily}
                onChange={(e) => {
                  setConfig((prev) => ({
                    ...prev,
                    presetName: 'Custom',
                    fontFamily: e.target.value,
                  }));
                }}
                className="mc-focus-ring rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-background)] px-2.5 py-2 text-xs text-[var(--mc-foreground)]"
              >
                {FONT_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between">
                <span className="font-medium text-[var(--mc-muted-foreground)]">
                  Glow Intensity
                </span>
                <span className="font-mono text-[var(--mc-foreground)]">
                  {config.glowIntensity.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={config.glowIntensity}
                onChange={(e) => {
                  setConfig((prev) => ({
                    ...prev,
                    presetName: 'Custom',
                    glowIntensity: Number(e.target.value),
                  }));
                }}
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between">
                <span className="font-medium text-[var(--mc-muted-foreground)]">
                  Motion Duration
                </span>
                <span className="font-mono text-[var(--mc-foreground)]">
                  {config.motionDurationMs}ms
                </span>
              </div>
              <input
                type="range"
                min={80}
                max={400}
                step={10}
                value={config.motionDurationMs}
                onChange={(e) => {
                  setConfig((prev) => ({
                    ...prev,
                    presetName: 'Custom',
                    motionDurationMs: Number(e.target.value),
                  }));
                }}
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between">
                <span className="font-medium text-[var(--mc-muted-foreground)]">VFX Intensity</span>
                <span className="font-mono text-[var(--mc-foreground)]">
                  {config.vfxIntensity.toFixed(2)}x
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={2}
                step={0.1}
                value={config.vfxIntensity}
                onChange={(e) => {
                  setConfig((prev) => ({
                    ...prev,
                    presetName: 'Custom',
                    vfxIntensity: Number(e.target.value),
                  }));
                }}
              />
            </label>

            <div className="flex flex-wrap gap-2 border-t border-[var(--mc-border)] pt-4">
              <button
                type="button"
                onClick={() => {
                  void handleCopy();
                }}
                className="mc-focus-ring inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-[var(--mc-radius-xs)] bg-[var(--mc-primary)] px-3 text-xs font-semibold text-[var(--mc-primary-foreground)]"
              >
                {copied ? (
                  <Check size={14} aria-hidden="true" />
                ) : (
                  <Copy size={14} aria-hidden="true" />
                )}
                <span>{copied ? 'Copied CSS' : 'Copy CSS'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="mc-focus-ring inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-background)] px-3 text-xs font-medium text-[var(--mc-foreground)] hover:border-[var(--mc-primary)]"
              >
                <Download size={14} aria-hidden="true" />
                <span>.css</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="mc-focus-ring inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-background)] px-3 text-xs font-medium text-[var(--mc-foreground)] hover:border-[var(--mc-primary)]"
              >
                <Save size={14} aria-hidden="true" />
                <span>{savedNotice ? 'Saved' : 'Save'}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset theme controls"
                className="mc-focus-ring inline-flex min-h-9 items-center justify-center rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-background)] px-2.5 text-xs text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)]"
              >
                <RotateCcw size={14} aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* Live Preview + Export CSS */}
          <div className="flex min-w-0 flex-col gap-6">
            <section
              ref={previewRef}
              data-theme={config.baseMode}
              aria-label="Live themed component preview"
              style={{ fontFamily: config.fontFamily }}
              className="flex flex-col gap-5 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-background)] p-6 text-[var(--mc-foreground)]"
            >
              <div className="flex items-center justify-between border-b border-[var(--mc-border)] pb-3">
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--mc-primary)]">
                    Live Preview — {config.presetName}
                  </p>
                  <h2 className="text-lg font-bold text-[var(--mc-foreground)]">
                    Monarch Surface Card
                  </h2>
                </div>
                <span className="rounded border border-[var(--mc-border)] bg-[var(--mc-surface)] px-2 py-0.5 font-mono text-xs">
                  {config.radiusPx}px radius
                </span>
              </div>

              <div className="grid gap-4 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] p-5 sm:grid-cols-2">
                <div className="flex flex-col gap-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--mc-primary)]">
                    Actions
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="monarch" size="sm">
                      Monarch
                    </Button>
                    <Button variant="default" size="sm">
                      Primary
                    </Button>
                    <Button variant="outline" size="sm">
                      Outline
                    </Button>
                    <Button variant="destructive" size="sm">
                      Destructive
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--mc-primary)]">
                    Form &amp; Overlays
                  </p>
                  <Select defaultValue="dark">
                    <SelectTrigger aria-label="Preview token preset">
                      <SelectValue placeholder="Choose surface" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dark">Obsidian Surface</SelectItem>
                      <SelectItem value="abyss">Abyss Surface</SelectItem>
                      <SelectItem value="emerald">Emerald Surface</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex gap-2">
                    <Popover>
                      <PopoverTrigger className="mc-btn mc-btn--secondary mc-btn--sm">
                        Popover
                      </PopoverTrigger>
                      <PopoverContent>
                        <p className="text-xs">Inherits active theme tokens.</p>
                        <div className="mt-2 flex justify-end">
                          <PopoverClose className="mc-btn mc-btn--monarch mc-btn--sm">
                            OK
                          </PopoverClose>
                        </div>
                      </PopoverContent>
                    </Popover>
                    <Dialog>
                      <DialogTrigger className="mc-btn mc-btn--outline mc-btn--sm">
                        Dialog
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Themed Modal</DialogTitle>
                          <DialogDescription>
                            Semantic CSS variables propagate cleanly into native modals.
                          </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                          <DialogClose className="mc-btn mc-btn--monarch mc-btn--sm">
                            Close
                          </DialogClose>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </div>
            </section>

            <CodeBlock code={generatedCss} language="css" filename="monarch-custom.css" />
          </div>
        </div>
      </div>
    </DocsLayout>
  );
}
