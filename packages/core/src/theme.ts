/**
 * Framework-agnostic Theme & Motion utilities for @monarch/core.
 *
 * Pure and SSR-safe: never touches browser storage (`localStorage`/`cookie`)
 * automatically. Persistence is the responsibility of host apps or React adapters.
 */

export type ThemeMode = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';
export type MotionPreference = 'system' | 'reduced' | 'off';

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
  '--mc-surface-hover',
  '--mc-card',
  '--mc-card-foreground',
  '--mc-popover',
  '--mc-popover-foreground',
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
