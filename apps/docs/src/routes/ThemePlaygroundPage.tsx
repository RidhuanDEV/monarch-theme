import {
  getContrastRatio,
  meetsWcagAA,
  meetsWcagAAA,
  parseThemeConfig,
  serializeThemeConfig,
  type MonarchContrast,
  type MonarchDensity,
  type MonarchDirection,
  type MonarchThemeConfig,
} from '@monarch/core';
import { Check, Copy, Download, RotateCcw, Save, Upload } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  StatCard,
  Textarea,
} from '@monarch/react';

import { CodeBlock } from '@/components/shared/CodeBlock';
import { DocsLayout } from '@/layouts/DocsLayout';

interface ThemeBuilderState {
  readonly presetName: string;
  readonly baseMode: 'dark' | 'light';
  readonly density: MonarchDensity;
  readonly contrast: MonarchContrast;
  readonly direction: MonarchDirection;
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
    label: 'Inter + Jost (Monarch Default)',
    value: "'Inter Variable', 'Inter', system-ui, -apple-system, sans-serif",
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

const PRESETS: readonly ThemeBuilderState[] = [
  {
    presetName: 'Monarch Dark',
    baseMode: 'dark',
    density: 'comfortable',
    contrast: 'normal',
    direction: 'ltr',
    background: '#040810',
    surface: '#071020',
    foreground: '#e6f7ff',
    primary: '#5fd0ff',
    primaryForeground: '#03111f',
    accent: '#818cf8',
    border: '#33587f',
    radiusPx: 4,
    fontFamily: FONT_OPTIONS[0]?.value ?? 'system-ui, sans-serif',
    glowIntensity: 1,
    motionDurationMs: 200,
    vfxIntensity: 1,
  },
  {
    presetName: 'Monarch Light',
    baseMode: 'light',
    density: 'comfortable',
    contrast: 'normal',
    direction: 'ltr',
    background: '#f4f7fb',
    surface: '#ffffff',
    foreground: '#062038',
    primary: '#0369a1',
    primaryForeground: '#ffffff',
    accent: '#4338ca',
    border: '#8aaac8',
    radiusPx: 4,
    fontFamily: FONT_OPTIONS[0]?.value ?? 'system-ui, sans-serif',
    glowIntensity: 0.35,
    motionDurationMs: 200,
    vfxIntensity: 0.75,
  },
  {
    presetName: 'Abyss',
    baseMode: 'dark',
    density: 'comfortable',
    contrast: 'normal',
    direction: 'ltr',
    background: '#05040d',
    surface: '#0c0920',
    foreground: '#f1ebff',
    primary: '#a78bfa',
    primaryForeground: '#0a041a',
    accent: '#38bdf8',
    border: '#3b2e68',
    radiusPx: 6,
    fontFamily: FONT_OPTIONS[0]?.value ?? 'system-ui, sans-serif',
    glowIntensity: 1,
    motionDurationMs: 220,
    vfxIntensity: 1,
  },
  {
    presetName: 'Emerald',
    baseMode: 'dark',
    density: 'compact',
    contrast: 'normal',
    direction: 'ltr',
    background: '#030d0a',
    surface: '#071c15',
    foreground: '#e6fff5',
    primary: '#34d399',
    primaryForeground: '#021710',
    accent: '#2dd4bf',
    border: '#1f5946',
    radiusPx: 2,
    fontFamily: FONT_OPTIONS[0]?.value ?? 'system-ui, sans-serif',
    glowIntensity: 0.9,
    motionDurationMs: 180,
    vfxIntensity: 0.9,
  },
  {
    presetName: 'High Contrast',
    baseMode: 'dark',
    density: 'comfortable',
    contrast: 'high',
    direction: 'ltr',
    background: '#000000',
    surface: '#070d16',
    foreground: '#ffffff',
    primary: '#7be0ff',
    primaryForeground: '#000000',
    accent: '#c4b5fd',
    border: '#8cddff',
    radiusPx: 2,
    fontFamily: FONT_OPTIONS[0]?.value ?? 'system-ui, sans-serif',
    glowIntensity: 0.25,
    motionDurationMs: 120,
    vfxIntensity: 0.25,
  },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function loadSavedTheme(): ThemeBuilderState {
  const fallback = PRESETS[0];
  if (!fallback) throw new Error('Default theme preset missing.');
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return fallback;
    return {
      presetName: typeof parsed.presetName === 'string' ? parsed.presetName : fallback.presetName,
      baseMode: parsed.baseMode === 'light' ? 'light' : 'dark',
      density:
        parsed.density === 'compact' || parsed.density === 'spacious'
          ? parsed.density
          : 'comfortable',
      contrast: parsed.contrast === 'high' ? 'high' : 'normal',
      direction: parsed.direction === 'rtl' ? 'rtl' : 'ltr',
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
  const [config, setConfig] = useState<ThemeBuilderState>(loadSavedTheme);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [exportFormat, setExportFormat] = useState<'css' | 'json'>('css');
  const [importDraft, setImportDraft] = useState('');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = previewRef.current;
    if (!node) return;
    node.style.setProperty('--mc-background', config.background);
    node.style.setProperty('--mc-surface', config.surface);
    node.style.setProperty('--mc-surface-elevated', config.surface);
    node.style.setProperty('--mc-card', config.surface);
    node.style.setProperty('--mc-foreground', config.foreground);
    node.style.setProperty('--mc-card-foreground', config.foreground);
    node.style.setProperty('--mc-primary', config.primary);
    node.style.setProperty('--mc-primary-foreground', config.primaryForeground);
    node.style.setProperty('--mc-accent', config.accent);
    node.style.setProperty('--mc-border', config.border);
    node.style.setProperty('--mc-ring', config.primary);
    node.style.setProperty('--mc-radius', `${String(config.radiusPx)}px`);
    node.style.setProperty('--mc-font-sans', config.fontFamily);
    node.style.setProperty('--mc-glow', config.primary);
    node.style.setProperty('--mc-glow-intensity', String(config.glowIntensity));
    node.style.setProperty('--mc-bracket-color', config.primary);
    node.style.setProperty('--mc-scan-color', config.primary);
    node.style.setProperty('--mc-spark-color', config.accent);
    node.style.setProperty('--mc-motion-duration', `${String(config.motionDurationMs)}ms`);
    node.style.setProperty('--mc-vfx-intensity', String(config.vfxIntensity));
  }, [config]);

  const canonicalThemeConfig = useMemo<MonarchThemeConfig>(
    () => ({
      version: 1,
      name: config.presetName,
      mode: config.baseMode,
      density: config.density,
      contrast: config.contrast,
      direction: config.direction,
      motion: 'system',
      vfxIntensity: Math.min(1, config.vfxIntensity),
      tokens: {
        '--mc-background': config.background,
        '--mc-surface': config.surface,
        '--mc-surface-elevated': config.surface,
        '--mc-card': config.surface,
        '--mc-foreground': config.foreground,
        '--mc-primary': config.primary,
        '--mc-primary-foreground': config.primaryForeground,
        '--mc-accent': config.accent,
        '--mc-border': config.border,
        '--mc-ring': config.primary,
        '--mc-radius': `${String(config.radiusPx)}px`,
        '--mc-font-sans': config.fontFamily,
        '--mc-glow': config.primary,
        '--mc-glow-intensity': config.glowIntensity.toFixed(2),
        '--mc-bracket-color': config.primary,
        '--mc-scan-color': config.primary,
        '--mc-spark-color': config.accent,
        '--mc-motion-duration': `${String(config.motionDurationMs)}ms`,
        '--mc-vfx-intensity': config.vfxIntensity.toFixed(2),
      },
    }),
    [config],
  );

  const generatedCss = useMemo(() => {
    const selector =
      config.baseMode === 'light'
        ? '[data-theme="light"], [data-mc-theme="light"]'
        : ':root, [data-theme="dark"], [data-mc-theme="dark"]';
    return `/* Generated by Monarch Theme Builder (${config.presetName}) */
${selector} {
  --mc-background: ${config.background};
  --mc-surface: ${config.surface};
  --mc-surface-elevated: ${config.surface};
  --mc-card: ${config.surface};
  --mc-foreground: ${config.foreground};
  --mc-primary: ${config.primary};
  --mc-primary-foreground: ${config.primaryForeground};
  --mc-accent: ${config.accent};
  --mc-border: ${config.border};
  --mc-ring: ${config.primary};
  --mc-radius: ${String(config.radiusPx)}px;
  --mc-font-sans: ${config.fontFamily};
  --mc-glow: ${config.primary};
  --mc-glow-intensity: ${config.glowIntensity.toFixed(2)};
  --mc-bracket-color: ${config.primary};
  --mc-scan-color: ${config.primary};
  --mc-spark-color: ${config.accent};
  --mc-motion-duration: ${String(config.motionDurationMs)}ms;
  --mc-vfx-intensity: ${config.vfxIntensity.toFixed(2)};
}`;
  }, [config]);

  const generatedJson = useMemo(
    () => serializeThemeConfig(canonicalThemeConfig),
    [canonicalThemeConfig],
  );

  const textContrast = getContrastRatio(config.foreground, config.background);
  const surfaceContrast = getContrastRatio(config.foreground, config.surface);
  const primaryBtnContrast = getContrastRatio(config.primaryForeground, config.primary);

  const activeExportText = exportFormat === 'css' ? generatedCss : generatedJson;

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(activeExportText);
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = (): void => {
    const ext = exportFormat === 'css' ? 'css' : 'json';
    const mime =
      exportFormat === 'css' ? 'text/css;charset=utf-8' : 'application/json;charset=utf-8';
    const blob = new Blob([activeExportText], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `monarch-custom.${ext}`;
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

  const handleImportJson = (): void => {
    const res = parseThemeConfig(importDraft);
    if (!res.ok || !res.config) {
      setImportFeedback(res.error ?? 'Failed to validate theme JSON.');
      return;
    }
    const parsed = res.config;
    const t = parsed.tokens;
    setConfig((prev) => ({
      ...prev,
      presetName: parsed.name,
      baseMode: parsed.mode === 'light' ? 'light' : 'dark',
      density: parsed.density,
      contrast: parsed.contrast,
      direction: parsed.direction,
      background: t['--mc-background'] ?? prev.background,
      surface: t['--mc-surface'] ?? prev.surface,
      foreground: t['--mc-foreground'] ?? prev.foreground,
      primary: t['--mc-primary'] ?? prev.primary,
      primaryForeground: t['--mc-primary-foreground'] ?? prev.primaryForeground,
      accent: t['--mc-accent'] ?? prev.accent,
      border: t['--mc-border'] ?? prev.border,
      vfxIntensity: parsed.vfxIntensity,
    }));
    setImportFeedback(`Imported validated theme "${parsed.name}".`);
  };

  const handleReset = (): void => {
    const initial = PRESETS[0];
    if (initial) setConfig(initial);
    setImportFeedback(null);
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
            Theme Builder
          </h1>
          <p className="text-sm text-[var(--mc-muted-foreground)]">
            Customize canonical <code className="font-mono">--mc-*</code> tokens, density,
            high-contrast mode, and RTL direction with real-time WCAG 2.2 contrast validation and
            safe JSON/CSS import &amp; export.
          </p>
        </header>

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

        <div className="grid gap-6 lg:grid-cols-[350px_1fr]">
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
                  <div className="mc-focus-ring relative flex items-center gap-2 rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-background)] px-2 py-1.5 transition-colors hover:border-[var(--mc-primary)]">
                    <span
                      aria-hidden="true"
                      className="h-4 w-5 shrink-0 rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] shadow-xs"
                      style={{ backgroundColor: config[key] }}
                    />
                    <input
                      type="color"
                      aria-label={`${label} color`}
                      value={config[key]}
                      onChange={(e) => {
                        updateColor(key, e.target.value);
                      }}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                    <span className="font-mono text-[11px] text-[var(--mc-foreground)]">
                      {config[key]}
                    </span>
                  </div>
                </label>
              ))}
            </div>

            {/* WCAG Contrast Checks */}
            <div className="flex flex-col gap-1.5 rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-background)] p-3 text-xs">
              <span className="font-semibold text-[var(--mc-foreground)]">
                WCAG 2.2 Contrast Check
              </span>
              {(
                [
                  ['Text / Background', textContrast],
                  ['Text / Surface', surfaceContrast],
                  ['Primary Button', primaryBtnContrast],
                ] as const
              ).map(([label, ratio]) => (
                <div key={label} className="flex items-center justify-between gap-2">
                  <span className="text-[var(--mc-muted-foreground)]">{label}</span>
                  <Badge
                    size="sm"
                    variant={
                      ratio !== null && meetsWcagAAA(ratio)
                        ? 'success'
                        : ratio !== null && meetsWcagAA(ratio)
                          ? 'primary'
                          : 'destructive'
                    }
                  >
                    {ratio !== null
                      ? `${ratio.toFixed(2)}:1 ${meetsWcagAAA(ratio) ? 'AAA' : meetsWcagAA(ratio) ? 'AA' : 'Fail'}`
                      : 'N/A'}
                  </Badge>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
              <div className="flex flex-col gap-1">
                <span className="font-medium text-[var(--mc-muted-foreground)]">Density</span>
                <Select
                  value={config.density}
                  onValueChange={(v) => {
                    if (v === 'compact' || v === 'comfortable' || v === 'spacious') {
                      setConfig((prev) => ({ ...prev, density: v }));
                    }
                  }}
                >
                  <SelectTrigger aria-label="Density">
                    <SelectValue placeholder="Density" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="compact">Compact</SelectItem>
                    <SelectItem value="comfortable">Comfort</SelectItem>
                    <SelectItem value="spacious">Spacious</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-medium text-[var(--mc-muted-foreground)]">Contrast</span>
                <Select
                  value={config.contrast}
                  onValueChange={(v) => {
                    setConfig((prev) => ({
                      ...prev,
                      contrast: v === 'high' ? 'high' : 'normal',
                    }));
                  }}
                >
                  <SelectTrigger aria-label="Contrast mode">
                    <SelectValue placeholder="Contrast" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-medium text-[var(--mc-muted-foreground)]">Direction</span>
                <Select
                  value={config.direction}
                  onValueChange={(v) => {
                    setConfig((prev) => ({
                      ...prev,
                      direction: v === 'rtl' ? 'rtl' : 'ltr',
                    }));
                  }}
                >
                  <SelectTrigger aria-label="Layout direction">
                    <SelectValue placeholder="Direction" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ltr">LTR</SelectItem>
                    <SelectItem value="rtl">RTL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Slider
              label="Border Radius"
              showValue
              min={0}
              max={16}
              step={1}
              value={config.radiusPx}
              formatValue={(val) => `${String(val)}px`}
              onValueChange={(radiusPx) => {
                setConfig((prev) => ({
                  ...prev,
                  presetName: 'Custom',
                  radiusPx,
                }));
              }}
            />

            <div className="flex flex-col gap-1.5 text-xs">
              <span className="font-medium text-[var(--mc-muted-foreground)]">Font Stack</span>
              <Select
                value={config.fontFamily}
                onValueChange={(fontFamily) => {
                  setConfig((prev) => ({
                    ...prev,
                    presetName: 'Custom',
                    fontFamily,
                  }));
                }}
              >
                <SelectTrigger aria-label="Font stack">
                  <SelectValue placeholder="Choose font stack" />
                </SelectTrigger>
                <SelectContent>
                  {FONT_OPTIONS.map((opt) => (
                    <SelectItem key={opt.label} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Slider
              label="Glow Intensity"
              showValue
              min={0}
              max={1}
              step={0.05}
              value={config.glowIntensity}
              formatValue={(val) => val.toFixed(2)}
              onValueChange={(glowIntensity) => {
                setConfig((prev) => ({
                  ...prev,
                  presetName: 'Custom',
                  glowIntensity,
                }));
              }}
            />

            <Slider
              label="Motion Duration"
              showValue
              min={80}
              max={400}
              step={10}
              value={config.motionDurationMs}
              formatValue={(val) => `${String(val)}ms`}
              onValueChange={(motionDurationMs) => {
                setConfig((prev) => ({
                  ...prev,
                  presetName: 'Custom',
                  motionDurationMs,
                }));
              }}
            />

            <div className="flex flex-wrap gap-2 border-t border-[var(--mc-border)] pt-4">
              <Button
                size="sm"
                variant="default"
                className="flex-1"
                leftIcon={
                  copied ? (
                    <Check size={14} aria-hidden="true" />
                  ) : (
                    <Copy size={14} aria-hidden="true" />
                  )
                }
                onClick={() => {
                  void handleCopy();
                }}
              >
                {copied ? 'Copied' : `Copy ${exportFormat.toUpperCase()}`}
              </Button>
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Download size={14} aria-hidden="true" />}
                onClick={handleDownload}
              >
                .{exportFormat}
              </Button>
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Save size={14} aria-hidden="true" />}
                onClick={handleSave}
              >
                {savedNotice ? 'Saved' : 'Save'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                aria-label="Reset theme controls"
                onClick={handleReset}
              >
                <RotateCcw size={14} aria-hidden="true" />
              </Button>
            </div>

            <div className="flex flex-col gap-2 border-t border-[var(--mc-border)] pt-4 text-xs">
              <span className="font-semibold text-[var(--mc-foreground)]">Import Theme JSON</span>
              <Textarea
                aria-label="Theme JSON import"
                rows={3}
                value={importDraft}
                onChange={(e) => {
                  setImportDraft(e.target.value);
                }}
                placeholder='{"version": 1, "name": "Brand", "tokens": {"--mc-primary": "#34d399"}}'
                className="font-mono text-[11px]"
              />
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Upload size={13} aria-hidden="true" />}
                onClick={handleImportJson}
              >
                Validate &amp; Import JSON
              </Button>
              {importFeedback ? (
                <p role="status" className="text-[11px] text-[var(--mc-primary)]">
                  {importFeedback}
                </p>
              ) : null}
            </div>
          </section>

          <div className="flex min-w-0 flex-col gap-6">
            <section
              ref={previewRef}
              dir={config.direction}
              data-theme={config.baseMode}
              data-mc-theme={config.baseMode}
              data-mc-density={config.density !== 'comfortable' ? config.density : undefined}
              data-mc-contrast={config.contrast !== 'normal' ? config.contrast : undefined}
              aria-label="Live themed component preview"
              style={{ fontFamily: config.fontFamily }}
              className="flex flex-col gap-5 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-background)] p-6 text-[var(--mc-foreground)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--mc-border)] pb-3">
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--mc-primary)]">
                    Live Preview — {config.presetName}
                  </p>
                  <h2 className="text-lg font-bold text-[var(--mc-foreground)]">
                    Enterprise Dashboard Preview
                  </h2>
                </div>
                <div className="flex gap-1.5">
                  <Badge variant="primary">{config.density}</Badge>
                  <Badge variant="outline">{config.direction.toUpperCase()}</Badge>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <StatCard label="Active Sessions" value="18,420" delta="+12.4%" trend="up" />
                <StatCard label="P99 Latency" value="42 ms" delta="-6.1%" trend="up" />
              </div>

              <Alert variant="info">
                <AlertTitle>Token Propagation Active</AlertTitle>
                <AlertDescription>
                  Density, contrast, RTL direction, and semantic tokens update every Monarch
                  component simultaneously.
                </AlertDescription>
              </Alert>

              <div className="grid gap-4 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] p-5 sm:grid-cols-2">
                <div className="flex flex-col gap-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--mc-primary)]">
                    Actions &amp; Inputs
                  </p>
                  <Input placeholder="Workspace name..." clearable />
                  <div className="flex flex-wrap gap-2">
                    <Button variant="monarch" size="sm">
                      Monarch
                    </Button>
                    <Button variant="default" size="sm">
                      Primary
                    </Button>
                    <Button variant="success" size="sm">
                      Success
                    </Button>
                    <Button variant="destructive" size="sm">
                      Delete
                    </Button>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--mc-primary)]">
                    Select &amp; Overlays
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

            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-pressed={exportFormat === 'css'}
                  onClick={() => {
                    setExportFormat('css');
                  }}
                  className={`mc-focus-ring rounded-[var(--mc-radius-xs)] border px-3 py-1.5 text-xs font-semibold ${
                    exportFormat === 'css'
                      ? 'border-[var(--mc-primary)] bg-[var(--mc-secondary)] text-[var(--mc-primary)]'
                      : 'border-[var(--mc-border)] bg-[var(--mc-surface)] text-[var(--mc-muted-foreground)]'
                  }`}
                >
                  CSS Variables
                </button>
                <button
                  type="button"
                  aria-pressed={exportFormat === 'json'}
                  onClick={() => {
                    setExportFormat('json');
                  }}
                  className={`mc-focus-ring rounded-[var(--mc-radius-xs)] border px-3 py-1.5 text-xs font-semibold ${
                    exportFormat === 'json'
                      ? 'border-[var(--mc-primary)] bg-[var(--mc-secondary)] text-[var(--mc-primary)]'
                      : 'border-[var(--mc-border)] bg-[var(--mc-surface)] text-[var(--mc-muted-foreground)]'
                  }`}
                >
                  Validated JSON (v1)
                </button>
              </div>
              <CodeBlock
                code={activeExportText}
                language={exportFormat === 'css' ? 'css' : 'json'}
                filename={exportFormat === 'css' ? 'monarch-custom.css' : 'monarch-theme.json'}
              />
            </div>
          </div>
        </div>
      </div>
    </DocsLayout>
  );
}
