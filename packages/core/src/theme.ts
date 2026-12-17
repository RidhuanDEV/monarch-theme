/**
 * Framework-agnostic Theme, Density, Contrast, RTL, Validation & WCAG utilities for @monarch/core.
 *
 * Pure and SSR-safe: never touches browser storage (`localStorage`/`cookie`)
 * automatically. Persistence is the responsibility of host apps or React adapters.
 */

export type ThemeMode = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';
export type MotionPreference = 'system' | 'reduced' | 'off';
export type MonarchDensity = 'compact' | 'comfortable' | 'spacious';
export type MonarchContrast = 'normal' | 'high';
export type MonarchDirection = 'ltr' | 'rtl';
export type MonarchThemePresetId =
  | 'monarch-dark'
  | 'monarch-light'
  | 'abyss'
  | 'emerald'
  | 'crimson'
  | 'high-contrast-dark'
  | 'high-contrast-light';

export interface MonarchTokenValues {
  readonly background: string;
  readonly foreground: string;
  readonly surface: string;
  readonly card: string;
  readonly primary: string;
  readonly accent: string;
  readonly border: string;
  readonly glow: string;
  readonly bracketColor: string;
  readonly scanColor: string;
  readonly sparkColor: string;
  readonly success: string;
  readonly warning: string;
  readonly destructive: string;
  readonly info: string;
}

export interface MonarchThemeConfig {
  readonly version: 1;
  readonly name: string;
  readonly mode: ThemeMode;
  readonly density: MonarchDensity;
  readonly contrast: MonarchContrast;
  readonly direction: MonarchDirection;
  readonly motion: MotionPreference;
  readonly vfxIntensity: number;
  readonly tokens: Readonly<Record<string, string>>;
}

export interface ThemeParseResult {
  readonly ok: boolean;
  readonly config?: MonarchThemeConfig;
  readonly error?: string;
}

export const MONARCH_DARK_TOKENS: MonarchTokenValues = {
  background: '#040810',
  foreground: '#e6f7ff',
  surface: '#071020',
  card: '#071020',
  primary: '#5fd0ff',
  accent: '#818cf8',
  border: '#33587f',
  glow: 'rgba(95, 208, 255, 0.5)',
  bracketColor: '#bfe8ff',
  scanColor: '#5fd0ff',
  sparkColor: '#bfe8ff',
  success: '#4dffa6',
  warning: '#ffd166',
  destructive: '#ff5c7c',
  info: '#8cddff',
} as const;

export const MONARCH_LIGHT_TOKENS: MonarchTokenValues = {
  background: '#f4f7fb',
  foreground: '#062038',
  surface: '#ffffff',
  card: '#ffffff',
  primary: '#0369a1',
  accent: '#4338ca',
  border: '#8aaac8',
  glow: 'rgba(3, 105, 161, 0.14)',
  bracketColor: '#07527d',
  scanColor: '#0369a1',
  sparkColor: '#0369a1',
  success: '#0b6b3f',
  warning: '#9a5b00',
  destructive: '#be123c',
  info: '#0369a1',
} as const;

export const MONARCH_SEMANTIC_TOKEN_NAMES = [
  '--mc-background',
  '--mc-foreground',
  '--mc-surface',
  '--mc-surface-elevated',
  '--mc-surface-hover',
  '--mc-card',
  '--mc-card-foreground',
  '--mc-popover',
  '--mc-popover-foreground',
  '--mc-overlay',
  '--mc-primary',
  '--mc-primary-foreground',
  '--mc-secondary',
  '--mc-secondary-foreground',
  '--mc-muted',
  '--mc-muted-foreground',
  '--mc-accent',
  '--mc-accent-foreground',
  '--mc-border',
  '--mc-input',
  '--mc-ring',
  '--mc-destructive',
  '--mc-success',
  '--mc-warning',
  '--mc-info',
] as const;

export const MONARCH_SIGNATURE_TOKEN_NAMES = [
  '--mc-glow',
  '--mc-glow-intensity',
  '--mc-aura',
  '--mc-bracket-color',
  '--mc-scan-color',
  '--mc-spark-color',
  '--mc-vfx-intensity',
  '--mc-motion-duration',
  '--mc-radius',
] as const;

export const MONARCH_CHART_TOKEN_NAMES = [
  '--mc-chart-1',
  '--mc-chart-2',
  '--mc-chart-3',
  '--mc-chart-4',
  '--mc-chart-5',
  '--mc-chart-6',
  '--mc-chart-7',
  '--mc-chart-8',
] as const;

export const MONARCH_THEME_PRESETS: Readonly<Record<MonarchThemePresetId, MonarchThemeConfig>> = {
  'monarch-dark': {
    version: 1,
    name: 'Monarch Dark',
    mode: 'dark',
    density: 'comfortable',
    contrast: 'normal',
    direction: 'ltr',
    motion: 'system',
    vfxIntensity: 1,
    tokens: {
      '--mc-background': '#040810',
      '--mc-foreground': '#e6f7ff',
      '--mc-surface': '#071020',
      '--mc-surface-elevated': '#0b1629',
      '--mc-card': '#071020',
      '--mc-primary': '#5fd0ff',
      '--mc-primary-foreground': '#03111f',
      '--mc-accent': '#818cf8',
      '--mc-border': '#33587f',
      '--mc-ring': '#5fd0ff',
      '--mc-glow': 'rgba(95, 208, 255, 0.5)',
      '--mc-bracket-color': '#bfe8ff',
      '--mc-scan-color': '#5fd0ff',
      '--mc-spark-color': '#bfe8ff',
      '--mc-radius': '4px',
      '--mc-glow-intensity': '1',
      '--mc-motion-duration': '200ms',
      '--mc-vfx-intensity': '1',
    },
  },
  'monarch-light': {
    version: 1,
    name: 'Monarch Light',
    mode: 'light',
    density: 'comfortable',
    contrast: 'normal',
    direction: 'ltr',
    motion: 'system',
    vfxIntensity: 0.75,
    tokens: {
      '--mc-background': '#f4f7fb',
      '--mc-foreground': '#062038',
      '--mc-surface': '#ffffff',
      '--mc-surface-elevated': '#ffffff',
      '--mc-card': '#ffffff',
      '--mc-primary': '#0369a1',
      '--mc-primary-foreground': '#ffffff',
      '--mc-accent': '#4338ca',
      '--mc-border': '#8aaac8',
      '--mc-ring': '#0369a1',
      '--mc-glow': 'rgba(3, 105, 161, 0.14)',
      '--mc-bracket-color': '#07527d',
      '--mc-scan-color': '#0369a1',
      '--mc-spark-color': '#0369a1',
      '--mc-radius': '4px',
      '--mc-glow-intensity': '0.35',
      '--mc-motion-duration': '200ms',
      '--mc-vfx-intensity': '0.75',
    },
  },
  abyss: {
    version: 1,
    name: 'Shadow Abyss',
    mode: 'dark',
    density: 'comfortable',
    contrast: 'normal',
    direction: 'ltr',
    motion: 'system',
    vfxIntensity: 1,
    tokens: {
      '--mc-background': '#05040d',
      '--mc-foreground': '#f1ebff',
      '--mc-surface': '#0c0920',
      '--mc-surface-elevated': '#141030',
      '--mc-card': '#0c0920',
      '--mc-primary': '#a78bfa',
      '--mc-primary-foreground': '#0a041a',
      '--mc-accent': '#38bdf8',
      '--mc-border': '#3b2e68',
      '--mc-ring': '#a78bfa',
      '--mc-glow': 'rgba(167, 139, 250, 0.45)',
      '--mc-bracket-color': '#ddd6fe',
      '--mc-scan-color': '#a78bfa',
      '--mc-spark-color': '#38bdf8',
      '--mc-radius': '6px',
      '--mc-glow-intensity': '1',
      '--mc-motion-duration': '220ms',
      '--mc-vfx-intensity': '1',
    },
  },
  emerald: {
    version: 1,
    name: 'Emerald Command',
    mode: 'dark',
    density: 'comfortable',
    contrast: 'normal',
    direction: 'ltr',
    motion: 'system',
    vfxIntensity: 0.9,
    tokens: {
      '--mc-background': '#030d0a',
      '--mc-foreground': '#e6fff5',
      '--mc-surface': '#071c15',
      '--mc-surface-elevated': '#0c2920',
      '--mc-card': '#071c15',
      '--mc-primary': '#34d399',
      '--mc-primary-foreground': '#021710',
      '--mc-accent': '#2dd4bf',
      '--mc-border': '#1f5946',
      '--mc-ring': '#34d399',
      '--mc-glow': 'rgba(52, 211, 153, 0.4)',
      '--mc-bracket-color': '#a7f3d0',
      '--mc-scan-color': '#34d399',
      '--mc-spark-color': '#6ee7b7',
      '--mc-radius': '2px',
      '--mc-glow-intensity': '0.9',
      '--mc-motion-duration': '180ms',
      '--mc-vfx-intensity': '0.9',
    },
  },
  crimson: {
    version: 1,
    name: 'Red Gate Alert',
    mode: 'dark',
    density: 'comfortable',
    contrast: 'normal',
    direction: 'ltr',
    motion: 'system',
    vfxIntensity: 0.9,
    tokens: {
      '--mc-background': '#100408',
      '--mc-foreground': '#fff0f3',
      '--mc-surface': '#1c0810',
      '--mc-surface-elevated': '#2a0d18',
      '--mc-card': '#1c0810',
      '--mc-primary': '#fb7185',
      '--mc-primary-foreground': '#1f030a',
      '--mc-accent': '#fbbf24',
      '--mc-border': '#6e2236',
      '--mc-ring': '#fb7185',
      '--mc-glow': 'rgba(251, 113, 133, 0.42)',
      '--mc-bracket-color': '#fecdd3',
      '--mc-scan-color': '#fb7185',
      '--mc-spark-color': '#fde68a',
      '--mc-radius': '4px',
      '--mc-glow-intensity': '0.9',
      '--mc-motion-duration': '180ms',
      '--mc-vfx-intensity': '0.9',
    },
  },
  'high-contrast-dark': {
    version: 1,
    name: 'High Contrast Dark',
    mode: 'dark',
    density: 'comfortable',
    contrast: 'high',
    direction: 'ltr',
    motion: 'reduced',
    vfxIntensity: 0.25,
    tokens: {
      '--mc-background': '#000000',
      '--mc-foreground': '#ffffff',
      '--mc-surface': '#070d16',
      '--mc-surface-elevated': '#0e1928',
      '--mc-card': '#070d16',
      '--mc-primary': '#7be0ff',
      '--mc-primary-foreground': '#000000',
      '--mc-accent': '#c4b5fd',
      '--mc-border': '#8cddff',
      '--mc-ring': '#ffffff',
      '--mc-radius': '2px',
    },
  },
  'high-contrast-light': {
    version: 1,
    name: 'High Contrast Light',
    mode: 'light',
    density: 'comfortable',
    contrast: 'high',
    direction: 'ltr',
    motion: 'reduced',
    vfxIntensity: 0.25,
    tokens: {
      '--mc-background': '#ffffff',
      '--mc-foreground': '#000000',
      '--mc-surface': '#ffffff',
      '--mc-surface-elevated': '#f4f7fb',
      '--mc-card': '#ffffff',
      '--mc-primary': '#004c75',
      '--mc-primary-foreground': '#ffffff',
      '--mc-accent': '#2e1065',
      '--mc-border': '#062038',
      '--mc-ring': '#000000',
      '--mc-radius': '2px',
    },
  },
};

const VALID_TOKEN_NAME_PATTERN = /^--mc-[a-z0-9-]+$/;
const UNSAFE_CSS_VALUE_PATTERN = /[;{}<>]|url\s*\(|expression\s*\(|@import/i;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function isValidMonarchTokenName(name: string): boolean {
  return VALID_TOKEN_NAME_PATTERN.test(name) && !FORBIDDEN_KEYS.has(name);
}

export function isSafeCssTokenValue(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 200) return false;
  return !UNSAFE_CSS_VALUE_PATTERN.test(trimmed);
}

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'dark' || value === 'light' || value === 'system';
}

function isMotionPreference(value: unknown): value is MotionPreference {
  return value === 'system' || value === 'reduced' || value === 'off';
}

function isMonarchDensity(value: unknown): value is MonarchDensity {
  return value === 'compact' || value === 'comfortable' || value === 'spacious';
}

function isMonarchContrast(value: unknown): value is MonarchContrast {
  return value === 'normal' || value === 'high';
}

function isMonarchDirection(value: unknown): value is MonarchDirection {
  return value === 'ltr' || value === 'rtl';
}

export function getSystemPrefersLight(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: light)').matches;
}

export function getSystemPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function resolveTheme(
  mode: ThemeMode,
  systemPrefersLight = getSystemPrefersLight(),
): ResolvedTheme {
  if (mode === 'light') return 'light';
  if (mode === 'dark') return 'dark';
  return systemPrefersLight ? 'light' : 'dark';
}

/**
 * Applies a theme mode to `document.documentElement` or a scoped container element.
 * Safe no-op during SSR.
 */
export function applyTheme(mode: ThemeMode, target?: Element | null): ResolvedTheme {
  const resolved = resolveTheme(mode);
  const el = target ?? (typeof document !== 'undefined' ? document.documentElement : null);
  if (el) {
    el.setAttribute('data-theme', mode === 'system' ? 'system' : resolved);
    el.setAttribute('data-mc-theme', resolved);
  }
  return resolved;
}

/**
 * Applies a motion preference attribute (`system`, `reduced`, `off`) to root or a scoped element.
 * Safe no-op during SSR.
 */
export function applyMotion(preference: MotionPreference, target?: Element | null): void {
  const el = target ?? (typeof document !== 'undefined' ? document.documentElement : null);
  if (!el) return;
  if (preference === 'system') {
    el.removeAttribute('data-mc-motion');
  } else {
    el.setAttribute('data-mc-motion', preference);
  }
}

/**
 * Applies density attribute (`compact`, `comfortable`, `spacious`) to root or scoped element.
 */
export function applyDensity(density: MonarchDensity, target?: Element | null): void {
  const el = target ?? (typeof document !== 'undefined' ? document.documentElement : null);
  if (!el) return;
  if (density === 'comfortable') {
    el.removeAttribute('data-mc-density');
  } else {
    el.setAttribute('data-mc-density', density);
  }
}

/**
 * Applies contrast attribute (`normal`, `high`) to root or scoped element.
 */
export function applyContrast(contrast: MonarchContrast, target?: Element | null): void {
  const el = target ?? (typeof document !== 'undefined' ? document.documentElement : null);
  if (!el) return;
  if (contrast === 'normal') {
    el.removeAttribute('data-mc-contrast');
  } else {
    el.setAttribute('data-mc-contrast', contrast);
  }
}

/**
 * Applies reading direction (`ltr`, `rtl`) to root or scoped element.
 */
export function applyDirection(direction: MonarchDirection, target?: Element | null): void {
  const el = target ?? (typeof document !== 'undefined' ? document.documentElement : null);
  if (!el) return;
  el.setAttribute('dir', direction);
}

/**
 * Applies validated `--mc-*` token overrides directly onto an HTMLElement's inline style.
 * Returns a cleanup callback that removes applied custom properties.
 */
export function applyCustomTokens(
  tokens: Readonly<Record<string, string>>,
  target?: HTMLElement | null,
): () => void {
  const el = target ?? (typeof document !== 'undefined' ? document.documentElement : null);
  if (!el) return () => undefined;

  const applied: string[] = [];
  for (const [key, value] of Object.entries(tokens)) {
    if (isValidMonarchTokenName(key) && isSafeCssTokenValue(value)) {
      el.style.setProperty(key, value.trim());
      applied.push(key);
    }
  }
  return () => {
    for (const key of applied) {
      el.style.removeProperty(key);
    }
  };
}

/**
 * Serializes a validated MonarchThemeConfig to formatted JSON.
 */
export function serializeThemeConfig(config: MonarchThemeConfig): string {
  const sanitizedTokens: Record<string, string> = {};
  for (const [key, value] of Object.entries(config.tokens)) {
    if (isValidMonarchTokenName(key) && isSafeCssTokenValue(value)) {
      sanitizedTokens[key] = value.trim();
    }
  }
  const normalized: MonarchThemeConfig = {
    version: 1,
    name: config.name.trim() || 'Custom Monarch Theme',
    mode: config.mode,
    density: config.density,
    contrast: config.contrast,
    direction: config.direction,
    motion: config.motion,
    vfxIntensity: Math.min(1, Math.max(0, config.vfxIntensity)),
    tokens: sanitizedTokens,
  };
  return JSON.stringify(normalized, null, 2);
}

/**
 * Parses and validates an untrusted JSON string into a safe MonarchThemeConfig.
 * Prevents prototype pollution and rejects unsafe CSS token names/values.
 */
export function parseThemeConfig(rawJson: string): ThemeParseResult {
  if (rawJson.length > 32_768) {
    return { ok: false, error: 'Theme JSON exceeds 32 KB safety limit.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax.' };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { ok: false, error: 'Theme configuration must be a JSON object.' };
  }

  const version: unknown = Reflect.get(parsed, 'version');
  if (version !== 1) {
    return { ok: false, error: 'Unsupported theme schema version (expected version: 1).' };
  }

  const nameRaw: unknown = Reflect.get(parsed, 'name');
  const modeRaw: unknown = Reflect.get(parsed, 'mode');
  const densityRaw: unknown = Reflect.get(parsed, 'density');
  const contrastRaw: unknown = Reflect.get(parsed, 'contrast');
  const directionRaw: unknown = Reflect.get(parsed, 'direction');
  const motionRaw: unknown = Reflect.get(parsed, 'motion');
  const vfxRaw: unknown = Reflect.get(parsed, 'vfxIntensity');
  const tokensRaw: unknown = Reflect.get(parsed, 'tokens');

  const mode: ThemeMode = isThemeMode(modeRaw) ? modeRaw : 'dark';
  const density: MonarchDensity = isMonarchDensity(densityRaw) ? densityRaw : 'comfortable';
  const contrast: MonarchContrast = isMonarchContrast(contrastRaw) ? contrastRaw : 'normal';
  const direction: MonarchDirection = isMonarchDirection(directionRaw) ? directionRaw : 'ltr';
  const motion: MotionPreference = isMotionPreference(motionRaw) ? motionRaw : 'system';
  const vfxIntensity =
    typeof vfxRaw === 'number' && Number.isFinite(vfxRaw) ? Math.min(1, Math.max(0, vfxRaw)) : 1;

  const tokens: Record<string, string> = {};
  if (typeof tokensRaw === 'object' && tokensRaw !== null && !Array.isArray(tokensRaw)) {
    for (const [key, val] of Object.entries(tokensRaw)) {
      if (!isValidMonarchTokenName(key)) {
        return {
          ok: false,
          error: `Disallowed token name "${key}". Tokens must start with --mc-.`,
        };
      }
      if (typeof val !== 'string' || !isSafeCssTokenValue(val)) {
        return { ok: false, error: `Unsafe or invalid CSS value for token "${key}".` };
      }
      tokens[key] = val.trim();
    }
  } else if (tokensRaw !== undefined) {
    return { ok: false, error: 'Theme "tokens" field must be an object map.' };
  }

  const name =
    typeof nameRaw === 'string' && nameRaw.trim().length > 0
      ? nameRaw.trim().slice(0, 80)
      : 'Imported Theme';

  return {
    ok: true,
    config: {
      version: 1,
      name,
      mode,
      density,
      contrast,
      direction,
      motion,
      vfxIntensity,
      tokens,
    },
  };
}

/**
 * Generates copy-pasteable CSS custom properties from a MonarchThemeConfig.
 */
export function generateThemeCss(config: MonarchThemeConfig, selector = ':root'): string {
  const lines: string[] = [
    `/* Monarch Theme — ${config.name} (schema v${String(config.version)}) */`,
    `${selector} {`,
  ];
  for (const [key, value] of Object.entries(config.tokens)) {
    if (isValidMonarchTokenName(key) && isSafeCssTokenValue(value)) {
      lines.push(`  ${key}: ${value.trim()};`);
    }
  }
  lines.push('}');
  return lines.join('\n');
}

/**
 * Parses a #RGB or #RRGGBB hex string into normalized RGB channels (0..255).
 */
export function parseHexColor(
  hex: string,
): { readonly r: number; readonly g: number; readonly b: number } | null {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = Number.parseInt(`${cleaned.charAt(0)}${cleaned.charAt(0)}`, 16);
    const g = Number.parseInt(`${cleaned.charAt(1)}${cleaned.charAt(1)}`, 16);
    const b = Number.parseInt(`${cleaned.charAt(2)}${cleaned.charAt(2)}`, 16);
    return { r, g, b };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    const r = Number.parseInt(cleaned.slice(0, 2), 16);
    const g = Number.parseInt(cleaned.slice(2, 4), 16);
    const b = Number.parseInt(cleaned.slice(4, 6), 16);
    return { r, g, b };
  }
  return null;
}

function relativeLuminance(r: number, g: number, b: number): number {
  const toLinear = (channel: number): number => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Computes the WCAG 2.x contrast ratio (1..21) between two hex colors.
 * Returns `null` if either color is not a valid 3- or 6-digit hex color.
 */
export function getContrastRatio(foregroundHex: string, backgroundHex: string): number | null {
  const fg = parseHexColor(foregroundHex);
  const bg = parseHexColor(backgroundHex);
  if (!fg || !bg) return null;
  const lum1 = relativeLuminance(fg.r, fg.g, fg.b);
  const lum2 = relativeLuminance(bg.r, bg.g, bg.b);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function meetsWcagAA(contrastRatio: number, largeText = false): boolean {
  return contrastRatio >= (largeText ? 3.0 : 4.5);
}

export function meetsWcagAAA(contrastRatio: number, largeText = false): boolean {
  return contrastRatio >= (largeText ? 4.5 : 7.0);
}

/**
 * Reads computed Monarch CSS custom properties from an element (or `:root`),
 * falling back cleanly to static token defaults during SSR or unstyled environments.
 */
export function readMonarchTokens(target?: Element | null): MonarchTokenValues {
  if (typeof window === 'undefined' || typeof window.getComputedStyle !== 'function') {
    return MONARCH_DARK_TOKENS;
  }
  const el = target ?? (typeof document !== 'undefined' ? document.documentElement : null);
  if (!el) return MONARCH_DARK_TOKENS;

  const isLight =
    el.getAttribute('data-mc-theme') === 'light' || el.getAttribute('data-theme') === 'light';
  const fallback = isLight ? MONARCH_LIGHT_TOKENS : MONARCH_DARK_TOKENS;
  const styles = window.getComputedStyle(el);

  const read = (name: string, fb: string): string => {
    const val = styles.getPropertyValue(name).trim();
    return val.length > 0 ? val : fb;
  };

  return {
    background: read('--mc-background', fallback.background),
    foreground: read('--mc-foreground', fallback.foreground),
    surface: read('--mc-surface', fallback.surface),
    card: read('--mc-card', fallback.card),
    primary: read('--mc-primary', fallback.primary),
    accent: read('--mc-accent', fallback.accent),
    border: read('--mc-border', fallback.border),
    glow: read('--mc-glow', fallback.glow),
    bracketColor: read('--mc-bracket-color', fallback.bracketColor),
    scanColor: read('--mc-scan-color', fallback.scanColor),
    sparkColor: read('--mc-spark-color', fallback.sparkColor),
    success: read('--mc-success', fallback.success),
    warning: read('--mc-warning', fallback.warning),
    destructive: read('--mc-destructive', fallback.destructive),
    info: read('--mc-info', fallback.info),
  };
}
