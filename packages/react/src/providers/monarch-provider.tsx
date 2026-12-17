'use client';

import {
  applyContrast,
  applyCustomTokens,
  applyDensity,
  applyDirection,
  applyMotion,
  applyTheme,
  createMonarchAudio,
  createMonarchFX,
  MONARCH_THEME_PRESETS,
  parseThemeConfig,
  resolveTheme,
  serializeThemeConfig,
  type MonarchAudioEngine,
  type MonarchContrast,
  type MonarchDensity,
  type MonarchDirection,
  type MonarchEffectOptionsMap,
  type MonarchEffectType,
  type MonarchFXEngine,
  type MonarchSfxType,
  type MonarchThemeConfig,
  type MonarchThemePresetId,
  type MotionPreference,
  type PlaySfxOptions,
  type ResolvedTheme,
  type ThemeMode,
  type ThemeParseResult,
} from '@monarch/core';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

export interface MonarchContextValue {
  readonly theme: ThemeMode;
  readonly resolvedTheme: ResolvedTheme;
  readonly setTheme: (theme: ThemeMode) => void;
  readonly motion: MotionPreference;
  readonly setMotion: (motion: MotionPreference) => void;
  readonly density: MonarchDensity;
  readonly setDensity: (density: MonarchDensity) => void;
  readonly contrast: MonarchContrast;
  readonly setContrast: (contrast: MonarchContrast) => void;
  readonly direction: MonarchDirection;
  readonly setDirection: (direction: MonarchDirection) => void;
  readonly customTokens: Readonly<Record<string, string>>;
  readonly setCustomTokens: (tokens: Readonly<Record<string, string>>) => void;
  readonly applyPreset: (presetId: MonarchThemePresetId) => void;
  readonly exportThemeJson: (name?: string) => string;
  readonly importThemeJson: (rawJson: string) => ThemeParseResult;
  readonly resetTheme: () => void;
  readonly vfxEnabled: boolean;
  readonly setVfxEnabled: (enabled: boolean) => void;
  readonly vfxIntensity: number;
  readonly setVfxIntensity: (value: number) => void;
  readonly sfxEnabled: boolean;
  readonly setSfxEnabled: (enabled: boolean) => void;
  readonly sfxVolume: number;
  readonly setSfxVolume: (volume: number) => void;
  readonly playVfx: <K extends MonarchEffectType>(
    effect: K,
    options?: MonarchEffectOptionsMap[K],
  ) => string | null;
  readonly playSfx: (type: MonarchSfxType, options?: PlaySfxOptions) => boolean;
}

export interface MonarchProviderProps {
  readonly defaultTheme?: ThemeMode;
  readonly defaultMotion?: MotionPreference;
  readonly defaultDensity?: MonarchDensity;
  readonly defaultContrast?: MonarchContrast;
  readonly defaultDirection?: MonarchDirection;
  readonly defaultPreset?: MonarchThemePresetId;
  readonly defaultCustomTokens?: Readonly<Record<string, string>>;
  readonly defaultVfxEnabled?: boolean;
  readonly defaultVfxIntensity?: number;
  readonly defaultSfxEnabled?: boolean;
  readonly defaultSfxVolume?: number;
  /** Optional localStorage key for persisting theme & preference choices on the client. */
  readonly storageKey?: string;
  /**
   * When true, renders a scoped wrapper container and applies theme/density/contrast/dir/tokens
   * only to that container (enabling nested independent theme providers).
   */
  readonly scoped?: boolean;
  readonly className?: string;
  readonly children: ReactNode;
}

const MonarchContext = createContext<MonarchContextValue | null>(null);

interface PersistedPreferences {
  readonly theme?: ThemeMode;
  readonly motion?: MotionPreference;
  readonly density?: MonarchDensity;
  readonly contrast?: MonarchContrast;
  readonly direction?: MonarchDirection;
  readonly vfxEnabled?: boolean;
  readonly sfxEnabled?: boolean;
}

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'dark' || value === 'light' || value === 'system';
}

function isMotionPreference(value: unknown): value is MotionPreference {
  return value === 'system' || value === 'reduced' || value === 'off';
}

function isDensity(value: unknown): value is MonarchDensity {
  return value === 'compact' || value === 'comfortable' || value === 'spacious';
}

function isContrast(value: unknown): value is MonarchContrast {
  return value === 'normal' || value === 'high';
}

function isDirection(value: unknown): value is MonarchDirection {
  return value === 'ltr' || value === 'rtl';
}

function readStoredPreferences(storageKey: string | undefined): PersistedPreferences | null {
  if (!storageKey || typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const themeVal: unknown = Reflect.get(parsed, 'theme');
    const motionVal: unknown = Reflect.get(parsed, 'motion');
    const densityVal: unknown = Reflect.get(parsed, 'density');
    const contrastVal: unknown = Reflect.get(parsed, 'contrast');
    const dirVal: unknown = Reflect.get(parsed, 'direction');
    const vfxVal: unknown = Reflect.get(parsed, 'vfxEnabled');
    const sfxVal: unknown = Reflect.get(parsed, 'sfxEnabled');
    return {
      ...(isThemeMode(themeVal) ? { theme: themeVal } : {}),
      ...(isMotionPreference(motionVal) ? { motion: motionVal } : {}),
      ...(isDensity(densityVal) ? { density: densityVal } : {}),
      ...(isContrast(contrastVal) ? { contrast: contrastVal } : {}),
      ...(isDirection(dirVal) ? { direction: dirVal } : {}),
      ...(typeof vfxVal === 'boolean' ? { vfxEnabled: vfxVal } : {}),
      ...(typeof sfxVal === 'boolean' ? { sfxEnabled: sfxVal } : {}),
    };
  } catch {
    return null;
  }
}

function subscribeSystemLight(callback: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => undefined;
  }
  const mq = window.matchMedia('(prefers-color-scheme: light)');
  mq.addEventListener('change', callback);
  return () => {
    mq.removeEventListener('change', callback);
  };
}

function getSystemLightSnapshot(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: light)').matches;
}

function getServerLightSnapshot(): boolean {
  return false;
}

function subscribeStorage(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener('storage', callback);
  };
}

export function MonarchProvider(props: MonarchProviderProps) {
  const {
    defaultPreset,
    defaultTheme,
    defaultMotion,
    defaultDensity,
    defaultContrast,
    defaultDirection,
    defaultCustomTokens,
    defaultVfxEnabled = true,
    defaultVfxIntensity,
    defaultSfxEnabled = false,
    defaultSfxVolume = 0.45,
    storageKey,
    scoped = false,
    className,
    children,
  } = props;

  const presetConfig = defaultPreset ? MONARCH_THEME_PRESETS[defaultPreset] : null;
  const initialTheme: ThemeMode = defaultTheme ?? presetConfig?.mode ?? 'dark';
  const initialMotion: MotionPreference = defaultMotion ?? presetConfig?.motion ?? 'system';
  const initialDensity: MonarchDensity = defaultDensity ?? presetConfig?.density ?? 'comfortable';
  const initialContrast: MonarchContrast = defaultContrast ?? presetConfig?.contrast ?? 'normal';
  const initialDirection: MonarchDirection = defaultDirection ?? presetConfig?.direction ?? 'ltr';
  const initialVfxIntensity = defaultVfxIntensity ?? presetConfig?.vfxIntensity ?? 1;
  const initialTokens: Readonly<Record<string, string>> = useMemo(
    () => ({
      ...(presetConfig?.tokens ?? {}),
      ...(defaultCustomTokens ?? {}),
    }),
    [presetConfig, defaultCustomTokens],
  );

  const storedRaw = useSyncExternalStore(
    subscribeStorage,
    () => {
      if (!storageKey || typeof window === 'undefined') return null;
      try {
        return window.localStorage.getItem(storageKey);
      } catch {
        return null;
      }
    },
    () => null,
  );

  const stored = useMemo(() => {
    if (!storedRaw || !storageKey) return null;
    return readStoredPreferences(storageKey);
  }, [storedRaw, storageKey]);

  const [themeOverride, setThemeOverride] = useState<ThemeMode | null>(null);
  const [motionOverride, setMotionOverride] = useState<MotionPreference | null>(null);
  const [densityOverride, setDensityOverride] = useState<MonarchDensity | null>(null);
  const [contrastOverride, setContrastOverride] = useState<MonarchContrast | null>(null);
  const [directionOverride, setDirectionOverride] = useState<MonarchDirection | null>(null);
  const [customTokens, setCustomTokens] = useState<Readonly<Record<string, string>>>(initialTokens);
  const [vfxOverride, setVfxOverride] = useState<boolean | null>(null);
  const [sfxOverride, setSfxOverride] = useState<boolean | null>(null);
  const [vfxIntensity, setVfxIntensity] = useState<number>(initialVfxIntensity);
  const [sfxVolume, setSfxVolume] = useState<number>(defaultSfxVolume);

  const theme: ThemeMode = themeOverride ?? stored?.theme ?? initialTheme;
  const motion: MotionPreference = motionOverride ?? stored?.motion ?? initialMotion;
  const density: MonarchDensity = densityOverride ?? stored?.density ?? initialDensity;
  const contrast: MonarchContrast = contrastOverride ?? stored?.contrast ?? initialContrast;
  const direction: MonarchDirection = directionOverride ?? stored?.direction ?? initialDirection;
  const vfxEnabled: boolean = vfxOverride ?? stored?.vfxEnabled ?? defaultVfxEnabled;
  const sfxEnabled: boolean = sfxOverride ?? stored?.sfxEnabled ?? defaultSfxEnabled;

  const systemPrefersLight = useSyncExternalStore(
    subscribeSystemLight,
    getSystemLightSnapshot,
    getServerLightSnapshot,
  );
  const resolvedTheme: ResolvedTheme = resolveTheme(theme, systemPrefersLight);

  const scopedRef = useRef<HTMLDivElement | null>(null);
  const fxRef = useRef<MonarchFXEngine | null>(null);
  const audioRef = useRef<MonarchAudioEngine | null>(null);

  const persist = useCallback(
    (next: PersistedPreferences) => {
      if (!storageKey || typeof window === 'undefined') return;
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota or private-browsing errors cleanly.
      }
    },
    [storageKey],
  );

  const currentPrefs = useCallback(
    (): PersistedPreferences => ({
      theme,
      motion,
      density,
      contrast,
      direction,
      vfxEnabled,
      sfxEnabled,
    }),
    [contrast, density, direction, motion, sfxEnabled, theme, vfxEnabled],
  );

  const setTheme = useCallback(
    (next: ThemeMode) => {
      setThemeOverride(next);
      persist({ ...currentPrefs(), theme: next });
    },
    [currentPrefs, persist],
  );

  const setMotion = useCallback(
    (next: MotionPreference) => {
      setMotionOverride(next);
      persist({ ...currentPrefs(), motion: next });
    },
    [currentPrefs, persist],
  );

  const setDensity = useCallback(
    (next: MonarchDensity) => {
      setDensityOverride(next);
      persist({ ...currentPrefs(), density: next });
    },
    [currentPrefs, persist],
  );

  const setContrast = useCallback(
    (next: MonarchContrast) => {
      setContrastOverride(next);
      persist({ ...currentPrefs(), contrast: next });
    },
    [currentPrefs, persist],
  );

  const setDirection = useCallback(
    (next: MonarchDirection) => {
      setDirectionOverride(next);
      persist({ ...currentPrefs(), direction: next });
    },
    [currentPrefs, persist],
  );

  const setVfxEnabled = useCallback(
    (next: boolean) => {
      setVfxOverride(next);
      persist({ ...currentPrefs(), vfxEnabled: next });
    },
    [currentPrefs, persist],
  );

  const setSfxEnabled = useCallback(
    (next: boolean) => {
      setSfxOverride(next);
      persist({ ...currentPrefs(), sfxEnabled: next });
    },
    [currentPrefs, persist],
  );

  const applyPreset = useCallback(
    (presetId: MonarchThemePresetId) => {
      const preset = MONARCH_THEME_PRESETS[presetId];
      setThemeOverride(preset.mode);
      setDensityOverride(preset.density);
      setContrastOverride(preset.contrast);
      setDirectionOverride(preset.direction);
      setMotionOverride(preset.motion);
      setVfxIntensity(preset.vfxIntensity);
      setCustomTokens(preset.tokens);
      persist({
        theme: preset.mode,
        motion: preset.motion,
        density: preset.density,
        contrast: preset.contrast,
        direction: preset.direction,
        vfxEnabled,
        sfxEnabled,
      });
    },
    [persist, sfxEnabled, vfxEnabled],
  );

  const exportThemeJson = useCallback(
    (name = 'Custom Monarch Theme'): string => {
      const config: MonarchThemeConfig = {
        version: 1,
        name,
        mode: theme,
        density,
        contrast,
        direction,
        motion,
        vfxIntensity,
        tokens: customTokens,
      };
      return serializeThemeConfig(config);
    },
    [contrast, customTokens, density, direction, motion, theme, vfxIntensity],
  );

  const importThemeJson = useCallback(
    (rawJson: string): ThemeParseResult => {
      const result = parseThemeConfig(rawJson);
      if (result.ok && result.config) {
        const cfg = result.config;
        setThemeOverride(cfg.mode);
        setDensityOverride(cfg.density);
        setContrastOverride(cfg.contrast);
        setDirectionOverride(cfg.direction);
        setMotionOverride(cfg.motion);
        setVfxIntensity(cfg.vfxIntensity);
        setCustomTokens(cfg.tokens);
        persist({
          theme: cfg.mode,
          motion: cfg.motion,
          density: cfg.density,
          contrast: cfg.contrast,
          direction: cfg.direction,
          vfxEnabled,
          sfxEnabled,
        });
      }
      return result;
    },
    [persist, sfxEnabled, vfxEnabled],
  );

  const resetTheme = useCallback(() => {
    setThemeOverride(initialTheme);
    setMotionOverride(initialMotion);
    setDensityOverride(initialDensity);
    setContrastOverride(initialContrast);
    setDirectionOverride(initialDirection);
    setCustomTokens(initialTokens);
    setVfxIntensity(initialVfxIntensity);
    setVfxOverride(defaultVfxEnabled);
    setSfxOverride(defaultSfxEnabled);
    setSfxVolume(defaultSfxVolume);
    if (storageKey && typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Ignore storage errors cleanly.
      }
    }
  }, [
    defaultSfxEnabled,
    defaultSfxVolume,
    defaultVfxEnabled,
    initialContrast,
    initialDensity,
    initialDirection,
    initialMotion,
    initialTheme,
    initialTokens,
    initialVfxIntensity,
    storageKey,
  ]);

  // StrictMode-safe VFX & Audio engine lifecycle.
  useEffect(() => {
    const fx = createMonarchFX({
      enabled: vfxEnabled,
      intensity: vfxIntensity,
      motion,
    });
    const audio = createMonarchAudio({
      enabled: sfxEnabled,
      volume: sfxVolume,
    });
    fxRef.current = fx;
    audioRef.current = audio;

    return () => {
      fx.destroy();
      audio.destroy();
      if (fxRef.current === fx) fxRef.current = null;
      if (audioRef.current === audio) audioRef.current = null;
    };
    // Instantiate once per mount; option updates synchronize via dedicated effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (scoped) return;
    applyTheme(theme);
  }, [scoped, theme, systemPrefersLight]);

  useEffect(() => {
    if (!scoped) {
      applyMotion(motion);
    }
    fxRef.current?.setMotion(motion);
  }, [scoped, motion]);

  useEffect(() => {
    if (scoped) return;
    applyDensity(density);
  }, [scoped, density]);

  useEffect(() => {
    if (scoped) return;
    applyContrast(contrast);
  }, [scoped, contrast]);

  useEffect(() => {
    if (scoped) return;
    applyDirection(direction);
  }, [scoped, direction]);

  useEffect(() => {
    const target = scoped ? scopedRef.current : null;
    if (scoped && !target) return;
    return applyCustomTokens(customTokens, target);
  }, [scoped, customTokens]);

  useEffect(() => {
    fxRef.current?.setEnabled(vfxEnabled);
  }, [vfxEnabled]);

  useEffect(() => {
    fxRef.current?.setIntensity(vfxIntensity);
  }, [vfxIntensity]);

  useEffect(() => {
    audioRef.current?.setSfxEnabled(sfxEnabled);
  }, [sfxEnabled]);

  useEffect(() => {
    audioRef.current?.setSfxVolume(sfxVolume);
  }, [sfxVolume]);

  const playVfx = useCallback(
    <K extends MonarchEffectType>(
      effect: K,
      options?: MonarchEffectOptionsMap[K],
    ): string | null => {
      if (!vfxEnabled || !fxRef.current) return null;
      return fxRef.current.play(effect, options);
    },
    [vfxEnabled],
  );

  const playSfx = useCallback(
    (type: MonarchSfxType, options?: PlaySfxOptions): boolean => {
      if (!sfxEnabled || !audioRef.current) return false;
      return audioRef.current.playSfx(type, options);
    },
    [sfxEnabled],
  );

  const value = useMemo<MonarchContextValue>(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      motion,
      setMotion,
      density,
      setDensity,
      contrast,
      setContrast,
      direction,
      setDirection,
      customTokens,
      setCustomTokens,
      applyPreset,
      exportThemeJson,
      importThemeJson,
      resetTheme,
      vfxEnabled,
      setVfxEnabled,
      vfxIntensity,
      setVfxIntensity,
      sfxEnabled,
      setSfxEnabled,
      sfxVolume,
      setSfxVolume,
      playVfx,
      playSfx,
    }),
    [
      theme,
      resolvedTheme,
      setTheme,
      motion,
      setMotion,
      density,
      setDensity,
      contrast,
      setContrast,
      direction,
      setDirection,
      customTokens,
      applyPreset,
      exportThemeJson,
      importThemeJson,
      resetTheme,
      vfxEnabled,
      setVfxEnabled,
      vfxIntensity,
      sfxEnabled,
      setSfxEnabled,
      sfxVolume,
      playVfx,
      playSfx,
    ],
  );

  if (scoped) {
    return (
      <MonarchContext.Provider value={value}>
        <div
          ref={scopedRef}
          data-mc-surface=""
          data-theme={theme === 'system' ? 'system' : resolvedTheme}
          data-mc-theme={resolvedTheme}
          data-mc-density={density !== 'comfortable' ? density : undefined}
          data-mc-contrast={contrast !== 'normal' ? contrast : undefined}
          data-mc-motion={motion !== 'system' ? motion : undefined}
          dir={direction}
          className={className}
        >
          {children}
        </div>
      </MonarchContext.Provider>
    );
  }

  return <MonarchContext.Provider value={value}>{children}</MonarchContext.Provider>;
}

export function useMonarchOptional(): MonarchContextValue | null {
  return useContext(MonarchContext);
}

export function useMonarch(): MonarchContextValue {
  const ctx = useContext(MonarchContext);
  if (!ctx) {
    throw new Error('useMonarch must be used within a <MonarchProvider>.');
  }
  return ctx;
}
