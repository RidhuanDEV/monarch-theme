'use client';

import {
  applyMotion,
  applyTheme,
  createMonarchAudio,
  createMonarchFX,
  resolveTheme,
  type MonarchAudioEngine,
  type MonarchEffectOptionsMap,
  type MonarchEffectType,
  type MonarchFXEngine,
  type MonarchSfxType,
  type MotionPreference,
  type PlaySfxOptions,
  type ResolvedTheme,
  type ThemeMode,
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
  readonly defaultVfxEnabled?: boolean;
  readonly defaultVfxIntensity?: number;
  readonly defaultSfxEnabled?: boolean;
  readonly defaultSfxVolume?: number;
  /** Optional localStorage key for persisting theme & preference choices on the client. */
  readonly storageKey?: string;
  readonly children: ReactNode;
}

const MonarchContext = createContext<MonarchContextValue | null>(null);

interface PersistedPreferences {
  readonly theme?: ThemeMode;
  readonly motion?: MotionPreference;
  readonly vfxEnabled?: boolean;
  readonly sfxEnabled?: boolean;
}

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'dark' || value === 'light' || value === 'system';
}

function isMotionPreference(value: unknown): value is MotionPreference {
  return value === 'system' || value === 'reduced' || value === 'off';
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
    const vfxVal: unknown = Reflect.get(parsed, 'vfxEnabled');
    const sfxVal: unknown = Reflect.get(parsed, 'sfxEnabled');
    return {
      ...(isThemeMode(themeVal) ? { theme: themeVal } : {}),
      ...(isMotionPreference(motionVal) ? { motion: motionVal } : {}),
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
    defaultTheme = 'dark',
    defaultMotion = 'system',
    defaultVfxEnabled = true,
    defaultVfxIntensity = 1,
    defaultSfxEnabled = false,
    defaultSfxVolume = 0.45,
    storageKey,
    children,
  } = props;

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
  const [vfxOverride, setVfxOverride] = useState<boolean | null>(null);
  const [sfxOverride, setSfxOverride] = useState<boolean | null>(null);
  const [vfxIntensity, setVfxIntensity] = useState<number>(defaultVfxIntensity);
  const [sfxVolume, setSfxVolume] = useState<number>(defaultSfxVolume);

  const theme: ThemeMode = themeOverride ?? stored?.theme ?? defaultTheme;
  const motion: MotionPreference = motionOverride ?? stored?.motion ?? defaultMotion;
  const vfxEnabled: boolean = vfxOverride ?? stored?.vfxEnabled ?? defaultVfxEnabled;
  const sfxEnabled: boolean = sfxOverride ?? stored?.sfxEnabled ?? defaultSfxEnabled;

  const systemPrefersLight = useSyncExternalStore(
    subscribeSystemLight,
    getSystemLightSnapshot,
    getServerLightSnapshot,
  );
  const resolvedTheme: ResolvedTheme = resolveTheme(theme, systemPrefersLight);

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

  const setTheme = useCallback(
    (next: ThemeMode) => {
      setThemeOverride(next);
      persist({ theme: next, motion, vfxEnabled, sfxEnabled });
    },
    [motion, persist, sfxEnabled, vfxEnabled],
  );

  const setMotion = useCallback(
    (next: MotionPreference) => {
      setMotionOverride(next);
      persist({ theme, motion: next, vfxEnabled, sfxEnabled });
    },
    [persist, sfxEnabled, theme, vfxEnabled],
  );

  const setVfxEnabled = useCallback(
    (next: boolean) => {
      setVfxOverride(next);
      persist({ theme, motion, vfxEnabled: next, sfxEnabled });
    },
    [motion, persist, sfxEnabled, theme],
  );

  const setSfxEnabled = useCallback(
    (next: boolean) => {
      setSfxOverride(next);
      persist({ theme, motion, vfxEnabled, sfxEnabled: next });
    },
    [motion, persist, theme, vfxEnabled],
  );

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
    applyTheme(theme);
  }, [theme, systemPrefersLight]);

  useEffect(() => {
    applyMotion(motion);
    fxRef.current?.setMotion(motion);
  }, [motion]);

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
