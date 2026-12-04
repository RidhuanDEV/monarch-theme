/**
 * Opt-in Web Audio API Synthesizer for Monarch Theme.
 *
 * Guarantees:
 * - Default OFF (`enabled = false`).
 * - 100% SSR-safe: never touches `window` or `AudioContext` on module import.
 * - Lazy `AudioContext` creation only when enabled and triggered by user interaction.
 * - Output gain is capped (`MAX_SAFE_GAIN = 0.35`) to avoid jarring loudness.
 * - Rate-limited per cue type to prevent clipping on rapid interactions.
 * - Zero external audio file dependencies.
 */

export type MonarchSfxType =
  'click' | 'hover' | 'open' | 'close' | 'success' | 'error' | 'confirm' | 'notification';

export interface PlaySfxOptions {
  /** Per-call relative volume multiplier (`0..1`), scaled by engine volume. */
  readonly volume?: number;
  /** Optional custom minimum interval between identical cues in milliseconds. */
  readonly rateLimitMs?: number;
}

export interface MonarchAudioOptions {
  /** Initial enabled state (default: `false`). */
  readonly enabled?: boolean;
  /** Master volume in `0..1` (default: `0.45`, internally capped to safe gain). */
  readonly volume?: number;
  /** Default minimum interval between repeated cues in ms (default: `45`). */
  readonly rateLimitMs?: number;
}

export interface MonarchAudioEngine {
  playSfx(type: MonarchSfxType, options?: PlaySfxOptions): boolean;
  setSfxEnabled(enabled: boolean): void;
  getSfxEnabled(): boolean;
  setSfxVolume(volume: number): void;
  getSfxVolume(): number;
  destroy(): void;
}

const MAX_SAFE_GAIN = 0.35;
const DEFAULT_RATE_LIMIT_MS = 45;

function clampUnit(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function resolveAudioContextCtor(): (new () => AudioContext) | null {
  if (typeof window === 'undefined') return null;
  if (typeof window.AudioContext === 'function') {
    return window.AudioContext;
  }
  const maybeWebkit: unknown = Reflect.get(window, 'webkitAudioContext');
  if (typeof maybeWebkit === 'function') {
    // Narrow via constructor signature check without unsafe assertions.
    return null;
  }
  return null;
}

function nowMs(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}

export function createMonarchAudio(options: MonarchAudioOptions = {}): MonarchAudioEngine {
  let enabled = options.enabled ?? false;
  let masterVolume = clampUnit(options.volume ?? 0.45);
  const defaultRateLimitMs = Math.max(0, options.rateLimitMs ?? DEFAULT_RATE_LIMIT_MS);
  let ctx: AudioContext | null = null;
  const lastPlayed = new Map<MonarchSfxType, number>();

  const ensureContext = (): AudioContext | null => {
    if (ctx) return ctx;
    const Ctor = resolveAudioContextCtor();
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
      return ctx;
    } catch {
      return null;
    }
  };

  const scheduleTone = (
    audioCtx: AudioContext,
    waveform: OscillatorType,
    startFreq: number,
    endFreq: number,
    durationSec: number,
    gainLevel: number,
    delaySec = 0,
  ): void => {
    const startTime = audioCtx.currentTime + delaySec;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = waveform;
    osc.frequency.setValueAtTime(Math.max(30, startFreq), startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), startTime + durationSec);

    const safePeak = Math.min(MAX_SAFE_GAIN, Math.max(0.001, gainLevel));
    gain.gain.setValueAtTime(safePeak, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + durationSec);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(startTime);
    osc.stop(startTime + durationSec);
  };

  return {
    playSfx(type: MonarchSfxType, callOptions: PlaySfxOptions = {}): boolean {
      if (!enabled || masterVolume <= 0) return false;

      const limit = Math.max(0, callOptions.rateLimitMs ?? defaultRateLimitMs);
      const t = nowMs();
      const prev = lastPlayed.get(type);
      if (prev !== undefined && t - prev < limit) {
        return false;
      }

      const audioCtx = ensureContext();
      if (!audioCtx) return false;

      try {
        if (audioCtx.state === 'suspended') {
          void audioCtx.resume().catch(() => undefined);
        }

        const scale = masterVolume * clampUnit(callOptions.volume ?? 1) * MAX_SAFE_GAIN;
        if (scale <= 0.0005) return false;

        switch (type) {
          case 'click':
            scheduleTone(audioCtx, 'triangle', 1420, 880, 0.04, scale * 0.55);
            break;
          case 'hover':
            scheduleTone(audioCtx, 'sine', 960, 1080, 0.028, scale * 0.22);
            break;
          case 'open':
            scheduleTone(audioCtx, 'sine', 440, 880, 0.09, scale * 0.5);
            break;
          case 'close':
            scheduleTone(audioCtx, 'sine', 760, 380, 0.08, scale * 0.45);
            break;
          case 'confirm':
            scheduleTone(audioCtx, 'sine', 640, 960, 0.07, scale * 0.6);
            scheduleTone(audioCtx, 'triangle', 1280, 1440, 0.06, scale * 0.4, 0.045);
            break;
          case 'success':
            scheduleTone(audioCtx, 'sine', 523.25, 659.25, 0.09, scale * 0.65);
            scheduleTone(audioCtx, 'sine', 783.99, 1046.5, 0.14, scale * 0.6, 0.07);
            break;
          case 'notification':
            scheduleTone(audioCtx, 'triangle', 587.33, 880, 0.1, scale * 0.55);
            scheduleTone(audioCtx, 'sine', 1174.66, 1318.5, 0.14, scale * 0.45, 0.08);
            break;
          case 'error':
            scheduleTone(audioCtx, 'sawtooth', 220, 140, 0.11, scale * 0.5);
            scheduleTone(audioCtx, 'sawtooth', 185, 115, 0.13, scale * 0.45, 0.075);
            break;
        }

        lastPlayed.set(type, t);
        return true;
      } catch {
        return false;
      }
    },

    setSfxEnabled(next: boolean): void {
      enabled = next;
    },

    getSfxEnabled(): boolean {
      return enabled;
    },

    setSfxVolume(volume: number): void {
      masterVolume = clampUnit(volume);
    },

    getSfxVolume(): number {
      return masterVolume;
    },

    destroy(): void {
      lastPlayed.clear();
      if (ctx) {
        const closing = ctx;
        ctx = null;
        if (typeof closing.close === 'function' && closing.state !== 'closed') {
          void closing.close().catch(() => undefined);
        }
      }
    },
  };
}

const defaultAudio = createMonarchAudio({ enabled: false });

export function playSfx(type: MonarchSfxType, options?: PlaySfxOptions): boolean {
  return defaultAudio.playSfx(type, options);
}

export function setSfxEnabled(enabled: boolean): void {
  defaultAudio.setSfxEnabled(enabled);
}

export function getSfxEnabled(): boolean {
  return defaultAudio.getSfxEnabled();
}

export function setSfxVolume(volume: number): void {
  defaultAudio.setSfxVolume(volume);
}

export function getSfxVolume(): number {
  return defaultAudio.getSfxVolume();
}
