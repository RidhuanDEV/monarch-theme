/**
 * Framework-agnostic Canvas 2D VFX Engine for Monarch Theme.
 *
 * Primitives:
 * - `brackets` : corner HUD target lock-on brackets
 * - `ring`     : expanding diamond or circular ripple pulse
 * - `sparks`   : particle-based rising square telemetry sparks
 * - `scan`     : scanning beam sweep across a bounding box
 * - `shards`   : geometric fragment burst
 * - `ticks`    : precision radial indicator ticks
 * - `notice`   : compact floating `[LABEL]` visual notification
 * - `spring`   : physics-based scalar transition on the shared engine clock
 *
 * Guarantees:
 * - 100% SSR-safe on import and instantiation (zero browser globals at module scope).
 * - Lazy canvas mounting on first visual playback.
 * - Zero idle animation loop when no effects are active.
 * - Auto-pauses when `document.visibilityState === 'hidden'`.
 * - Respects `motion: 'system' | 'reduced' | 'off'` and `prefers-reduced-motion`.
 * - Clean `destroy()` safe under React StrictMode double mount/unmount.
 * - Graceful degradation when Canvas 2D is unavailable.
 */

import { Spring } from './spring.js';
import {
  getSystemPrefersReducedMotion,
  readMonarchTokens,
  type MonarchTokenValues,
  type MotionPreference,
} from './theme.js';

export type MonarchEffectType =
  'brackets' | 'ring' | 'sparks' | 'scan' | 'shards' | 'ticks' | 'notice' | 'spring';

export type EffectId = string;

export interface BaseEffectOptions {
  /** Center X in viewport pixels (derived from `target` if omitted). */
  readonly x?: number;
  /** Center Y in viewport pixels (derived from `target` if omitted). */
  readonly y?: number;
  /** Width in pixels for box-based effects (derived from `target` if omitted). */
  readonly width?: number;
  /** Height in pixels for box-based effects (derived from `target` if omitted). */
  readonly height?: number;
  /** Optional DOM element used to compute bounding box automatically. */
  readonly target?: Element | null;
  /** Effect duration in milliseconds. */
  readonly duration?: number;
  /** Relative intensity multiplier (`0..2`, default `1`). */
  readonly intensity?: number;
  /** Override color (CSS color string). */
  readonly color?: string;
  /** Invoked when the effect finishes or is explicitly stopped. */
  readonly onComplete?: () => void;
}

export interface BracketsEffectOptions extends BaseEffectOptions {
  readonly armLength?: number;
  readonly gap?: number;
  readonly lineWidth?: number;
}

export interface RingEffectOptions extends BaseEffectOptions {
  readonly radius?: number;
  readonly square?: boolean;
  readonly lineWidth?: number;
}

export interface SparksEffectOptions extends BaseEffectOptions {
  readonly count?: number;
  readonly spread?: number;
  readonly speed?: number;
  readonly size?: number;
}

export interface ScanEffectOptions extends BaseEffectOptions {
  readonly direction?: 'down' | 'up';
  readonly lineWidth?: number;
}

export interface ShardsEffectOptions extends BaseEffectOptions {
  readonly count?: number;
  readonly speed?: number;
  readonly size?: number;
  readonly angle?: number;
  readonly arc?: number;
}

export interface TicksEffectOptions extends BaseEffectOptions {
  readonly count?: number;
  readonly radius?: number;
  readonly length?: number;
  readonly direction?: number;
  readonly fan?: number;
}

export interface NoticeEffectOptions extends BaseEffectOptions {
  readonly label?: string;
}

export interface SpringEffectOptions extends BaseEffectOptions {
  readonly from?: number;
  readonly to?: number;
  readonly initialVelocity?: number;
  readonly stiffness?: number;
  readonly damping?: number;
  readonly mass?: number;
  readonly restThreshold?: number;
  readonly onUpdate?: (value: number, velocity: number) => void;
}

export interface MonarchEffectOptionsMap {
  brackets: BracketsEffectOptions;
  ring: RingEffectOptions;
  sparks: SparksEffectOptions;
  scan: ScanEffectOptions;
  shards: ShardsEffectOptions;
  ticks: TicksEffectOptions;
  notice: NoticeEffectOptions;
  spring: SpringEffectOptions;
}

export interface MonarchFXOptions {
  /** Whether VFX rendering is enabled initially (default: `true`). */
  readonly enabled?: boolean;
  /** Global intensity multiplier (`0..2`, default: `1`). */
  readonly intensity?: number;
  /** Motion policy (`'system' | 'reduced' | 'off'`, default: `'system'`). */
  readonly motion?: MotionPreference;
  /** Maximum active particles across particle effects (default: `120`). */
  readonly maxParticles?: number;
  /** Optional host container for the overlay canvas (defaults to `document.body`). */
  readonly container?: HTMLElement | null;
  /** Optional existing canvas element to draw into instead of creating one. */
  readonly canvas?: HTMLCanvasElement | null;
}

export interface MonarchFXEngine {
  play<K extends MonarchEffectType>(effect: K, options?: MonarchEffectOptionsMap[K]): EffectId;
  stop(effectId: EffectId): boolean;
  stopAll(): void;
  setEnabled(enabled: boolean): void;
  isEnabled(): boolean;
  setIntensity(value: number): void;
  getIntensity(): number;
  setMotion(mode: MotionPreference): void;
  getMotion(): MotionPreference;
  /** Deterministically advances active effects by `deltaTimeSeconds` (useful for tests/playgrounds). */
  advance(deltaTimeSeconds: number): void;
  getActiveCount(): number;
  isRunning(): boolean;
  destroy(): void;
}

interface ActiveEffect {
  readonly id: EffectId;
  readonly kind: MonarchEffectType;
  readonly visual: boolean;
  readonly particleCount: number;
  elapsed: number;
  readonly durationSec: number;
  readonly step: (dt: number, elapsed: number, progress: number) => boolean;
  readonly draw: (
    ctx: CanvasRenderingContext2D,
    progress: number,
    tokens: MonarchTokenValues,
  ) => void;
  readonly onComplete?: (() => void) | undefined;
}

interface Bounds {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

const TAU = Math.PI * 2;
const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));
const easeOutCubic = (t: number): number => 1 - (1 - t) ** 3;
const easeInCubic = (t: number): number => t * t * t;
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const rand = (min: number, max: number): number => min + Math.random() * (max - min);

function resolveBounds(options: BaseEffectOptions): Bounds {
  let x = options.x ?? 0;
  let y = options.y ?? 0;
  let width = options.width ?? 120;
  let height = options.height ?? 44;

  if (options.target && typeof options.target.getBoundingClientRect === 'function') {
    const rect = options.target.getBoundingClientRect();
    x = options.x ?? rect.left + rect.width / 2;
    y = options.y ?? rect.top + rect.height / 2;
    width = options.width ?? Math.max(16, rect.width);
    height = options.height ?? Math.max(16, rect.height);
  }

  return { x, y, width, height };
}

export function createMonarchFX(options: MonarchFXOptions = {}): MonarchFXEngine {
  let enabled = options.enabled ?? true;
  let intensity = clamp(options.intensity ?? 1, 0, 2);
  let motion: MotionPreference = options.motion ?? 'system';
  const maxParticles = Math.max(0, Math.round(options.maxParticles ?? 120));
  const externalCanvas = options.canvas ?? null;
  const hostContainer = options.container ?? null;

  let ownedCanvas: HTMLCanvasElement | null = null;
  let canvas: HTMLCanvasElement | null = externalCanvas;
  let ctx: CanvasRenderingContext2D | null = null;
  let canvasUnavailable = false;
  let dpr = 1;
  let rafId: number | null = null;
  let lastFrameMs = 0;
  let destroyed = false;
  let idCounter = 0;
  let pausedByVisibility = false;
  let listenersAttached = false;
  let tokens: MonarchTokenValues = readMonarchTokens(hostContainer);

  const active = new Map<EffectId, ActiveEffect>();

  const isReducedMotionActive = (): boolean => {
    if (motion === 'off' || motion === 'reduced') return true;
    return getSystemPrefersReducedMotion();
  };

  const getCurrentParticles = (): number => {
    let total = 0;
    for (const item of active.values()) {
      total += item.particleCount;
    }
    return total;
  };

  const syncCanvasSize = (): void => {
    if (!canvas || typeof window === 'undefined') return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = externalCanvas
      ? Math.max(1, externalCanvas.clientWidth || externalCanvas.width || 300)
      : Math.max(1, window.innerWidth);
    const height = externalCanvas
      ? Math.max(1, externalCanvas.clientHeight || externalCanvas.height || 150)
      : Math.max(1, window.innerHeight);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (canvas.width !== targetW) canvas.width = targetW;
    if (canvas.height !== targetH) canvas.height = targetH;
  };

  const handleResize = (): void => {
    syncCanvasSize();
  };

  const handleVisibilityChange = (): void => {
    if (typeof document === 'undefined') return;
    pausedByVisibility = document.visibilityState === 'hidden';
    if (!pausedByVisibility && active.size > 0 && rafId === null && !destroyed) {
      startLoop();
    }
  };

  const attachListeners = (): void => {
    if (listenersAttached || typeof window === 'undefined') return;
    listenersAttached = true;
    window.addEventListener('resize', handleResize);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
      pausedByVisibility = document.visibilityState === 'hidden';
    }
  };

  const detachListeners = (): void => {
    if (!listenersAttached || typeof window === 'undefined') return;
    listenersAttached = false;
    window.removeEventListener('resize', handleResize);
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    }
  };

  const ensureCanvas = (): CanvasRenderingContext2D | null => {
    if (destroyed || canvasUnavailable) return null;
    if (ctx) return ctx;
    if (typeof document === 'undefined' || typeof window === 'undefined') {
      return null;
    }

    if (!canvas) {
      const mountTarget = hostContainer ?? document.querySelector('body');
      if (!mountTarget) return null;
      const el = document.createElement('canvas');
      el.setAttribute('aria-hidden', 'true');
      el.setAttribute('data-monarch-fx-canvas', 'true');
      el.style.position = 'fixed';
      el.style.inset = '0';
      el.style.width = '100vw';
      el.style.height = '100vh';
      el.style.pointerEvents = 'none';
      el.style.zIndex = '9990';
      mountTarget.appendChild(el);
      ownedCanvas = el;
      canvas = el;
    }

    try {
      const context = canvas.getContext('2d');
      if (!context) {
        canvasUnavailable = true;
        return null;
      }
      ctx = context;
      syncCanvasSize();
      attachListeners();
      return ctx;
    } catch {
      canvasUnavailable = true;
      return null;
    }
  };

  const clearCanvas = (): void => {
    if (!ctx || !canvas) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
  };

  const stopLoop = (): void => {
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
    }
    rafId = null;
  };

  const stepAndRender = (dtSeconds: number): void => {
    const dt = clamp(dtSeconds, 0, 0.05);
    const completed: ActiveEffect[] = [];

    for (const item of active.values()) {
      item.elapsed += dt;
      const progress = item.durationSec > 0 ? clamp(item.elapsed / item.durationSec, 0, 1) : 1;
      const keepAlive = item.step(dt, item.elapsed, progress);
      if (!keepAlive) {
        completed.push(item);
      }
    }

    for (const item of completed) {
      active.delete(item.id);
      item.onComplete?.();
    }

    const hasVisual = Array.from(active.values()).some((item) => item.visual);
    if (ctx && canvas) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
      if (hasVisual && enabled && motion !== 'off') {
        for (const item of active.values()) {
          if (!item.visual) continue;
          const progress = item.durationSec > 0 ? clamp(item.elapsed / item.durationSec, 0, 1) : 1;
          ctx.save();
          item.draw(ctx, progress, tokens);
          ctx.restore();
        }
      }
    }

    if (active.size === 0) {
      stopLoop();
    }
  };

  const canRunLoop = (): boolean => !destroyed && !pausedByVisibility;

  const frameTick = (timestampMs: number): void => {
    rafId = null;
    if (!canRunLoop() || active.size === 0) return;
    const dt = lastFrameMs > 0 ? (timestampMs - lastFrameMs) / 1000 : 1 / 60;
    lastFrameMs = timestampMs;
    stepAndRender(dt);
    if (active.size > 0 && canRunLoop()) {
      rafId = requestAnimationFrame(frameTick);
    }
  };

  const startLoop = (): void => {
    if (destroyed || rafId !== null || pausedByVisibility) return;
    if (typeof requestAnimationFrame !== 'function') return;
    tokens = readMonarchTokens(hostContainer);
    lastFrameMs =
      typeof performance !== 'undefined' && typeof performance.now === 'function'
        ? performance.now()
        : Date.now();
    rafId = requestAnimationFrame(frameTick);
  };

  type EffectBuilderMap = {
    [K in MonarchEffectType]: (
      id: EffectId,
      bounds: Bounds,
      effIntensity: number,
      options?: MonarchEffectOptionsMap[K],
    ) => ActiveEffect;
  };

  const builders: EffectBuilderMap = {
    spring(id, _bounds, _effIntensity, spOpts = {}) {
      const spring = new Spring({
        initialValue: spOpts.from ?? 0,
        target: spOpts.to ?? 1,
        initialVelocity: spOpts.initialVelocity ?? 0,
        stiffness: spOpts.stiffness ?? 420,
        damping: spOpts.damping ?? 32,
        mass: spOpts.mass ?? 1,
        restThreshold: spOpts.restThreshold ?? 0.001,
      });

      return {
        id,
        kind: 'spring',
        visual: false,
        particleCount: 0,
        elapsed: 0,
        durationSec: Math.max(0.05, (spOpts.duration ?? 2000) / 1000),
        step(dt) {
          const result = spring.step(dt);
          spOpts.onUpdate?.(result.value, result.velocity);
          return !result.done;
        },
        draw() {
          // Spring drives state callbacks without drawing onto the canvas.
        },
        onComplete: spOpts.onComplete,
      };
    },

    brackets(id, bounds, effIntensity, bOpts = {}) {
      const durationSec = Math.max(0.08, (bOpts.duration ?? 420) / 1000);
      const arm = Math.max(4, bOpts.armLength ?? 10);
      const gap = (bOpts.gap ?? 12) * effIntensity;
      const lw = bOpts.lineWidth ?? 2;

      return {
        id,
        kind: 'brackets',
        visual: true,
        particleCount: 0,
        elapsed: 0,
        durationSec,
        step(_dt, elapsed) {
          return elapsed < durationSec;
        },
        draw(c, k, t) {
          const pad = gap * (1 - easeOutCubic(k));
          const hw = bounds.width / 2 + pad;
          const hh = bounds.height / 2 + pad;
          c.globalAlpha = 1 - easeInCubic(clamp((k - 0.55) / 0.45, 0, 1));
          c.strokeStyle = bOpts.color ?? t.bracketColor;
          c.lineWidth = lw;
          c.beginPath();
          const corners: ReadonlyArray<readonly [number, number]> = [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ];
          for (const [sx, sy] of corners) {
            const cx = bounds.x + sx * hw;
            const cy = bounds.y + sy * hh;
            c.moveTo(cx - sx * arm, cy);
            c.lineTo(cx, cy);
            c.lineTo(cx, cy - sy * arm);
          }
          c.stroke();
        },
        onComplete: bOpts.onComplete,
      };
    },

    ring(id, bounds, effIntensity, rOpts = {}) {
      const durationSec = Math.max(0.1, (rOpts.duration ?? 520) / 1000);
      const radius = Math.max(8, (rOpts.radius ?? 44) * effIntensity);
      const square = rOpts.square ?? true;
      const lw = rOpts.lineWidth ?? 2;

      return {
        id,
        kind: 'ring',
        visual: true,
        particleCount: 0,
        elapsed: 0,
        durationSec,
        step(_dt, elapsed) {
          return elapsed < durationSec;
        },
        draw(c, k, t) {
          const rad = radius * (0.25 + easeOutCubic(k) * 0.85);
          c.globalAlpha = 1 - easeInCubic(k);
          c.strokeStyle = rOpts.color ?? t.primary;
          c.lineWidth = Math.max(0.5, lw * (1 - k * 0.65));
          c.beginPath();
          if (square) {
            c.moveTo(bounds.x, bounds.y - rad);
            c.lineTo(bounds.x + rad, bounds.y);
            c.lineTo(bounds.x, bounds.y + rad);
            c.lineTo(bounds.x - rad, bounds.y);
            c.closePath();
          } else {
            c.arc(bounds.x, bounds.y, rad, 0, TAU);
          }
          c.stroke();
        },
        onComplete: rOpts.onComplete,
      };
    },

    sparks(id, bounds, effIntensity, sOpts = {}) {
      const durationSec = Math.max(0.12, (sOpts.duration ?? 680) / 1000);
      const remainingBudget = Math.max(0, maxParticles - getCurrentParticles());
      const desired = Math.round((sOpts.count ?? 14) * effIntensity);
      const count = Math.min(desired, remainingBudget);
      const spread = sOpts.spread ?? Math.max(32, bounds.width * 0.5);
      const speed = (sOpts.speed ?? 85) * effIntensity;
      const size = sOpts.size ?? 3.2;

      const particles = Array.from({ length: count }, () => ({
        x: bounds.x + rand(-spread * 0.5, spread * 0.5),
        y: bounds.y + rand(-spread * 0.25, spread * 0.25),
        vx: rand(-34, 34),
        vy: -speed * rand(0.55, 1.25),
        s: size * rand(0.7, 1.35),
      }));

      return {
        id,
        kind: 'sparks',
        visual: true,
        particleCount: count,
        elapsed: 0,
        durationSec,
        step(dt, elapsed) {
          for (const p of particles) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy *= 0.96;
          }
          return elapsed < durationSec;
        },
        draw(c, k, t) {
          c.fillStyle = sOpts.color ?? t.sparkColor;
          for (const p of particles) {
            const s = p.s * (1 - k * 0.85);
            if (s <= 0.25) continue;
            c.globalAlpha = 1 - k * 0.75;
            c.fillRect(p.x - s / 2, p.y - s / 2, s, s);
          }
        },
        onComplete: sOpts.onComplete,
      };
    },

    scan(id, bounds, effIntensity, scOpts = {}) {
      const durationSec = Math.max(0.1, (scOpts.duration ?? 360) / 1000);
      const down = scOpts.direction !== 'up';
      const lw = scOpts.lineWidth ?? 2;

      return {
        id,
        kind: 'scan',
        visual: true,
        particleCount: 0,
        elapsed: 0,
        durationSec,
        step(_dt, elapsed) {
          return elapsed < durationSec;
        },
        draw(c, k, t) {
          const u = easeOutCubic(k);
          const py = down
            ? lerp(bounds.y - bounds.height / 2, bounds.y + bounds.height / 2, u)
            : lerp(bounds.y + bounds.height / 2, bounds.y - bounds.height / 2, u);
          c.globalAlpha = Math.sin(k * Math.PI) * clamp(effIntensity, 0.2, 1);
          c.strokeStyle = scOpts.color ?? t.scanColor;
          c.lineWidth = lw;
          c.beginPath();
          c.moveTo(bounds.x - bounds.width / 2, py);
          c.lineTo(bounds.x + bounds.width / 2, py);
          c.stroke();
        },
        onComplete: scOpts.onComplete,
      };
    },

    shards(id, bounds, effIntensity, shOpts = {}) {
      const durationSec = Math.max(0.12, (shOpts.duration ?? 560) / 1000);
      const remainingBudget = Math.max(0, maxParticles - getCurrentParticles());
      const desired = Math.round((shOpts.count ?? 8) * effIntensity);
      const count = Math.min(desired, remainingBudget);
      const speed = (shOpts.speed ?? 140) * effIntensity;
      const size = shOpts.size ?? 4.5;
      const baseAngle = shOpts.angle ?? -Math.PI / 2;
      const arc = shOpts.arc ?? TAU;

      const items = Array.from({ length: count }, () => ({
        angle: baseAngle + rand(-arc / 2, arc / 2),
        speed: speed * rand(0.5, 1.15),
        size: size * rand(0.65, 1.3),
        spin: rand(-6, 6),
      }));

      return {
        id,
        kind: 'shards',
        visual: true,
        particleCount: count,
        elapsed: 0,
        durationSec,
        step(_dt, elapsed) {
          return elapsed < durationSec;
        },
        draw(c, k, t) {
          const elapsed = k * durationSec;
          const col = shOpts.color ?? t.primary;
          for (const it of items) {
            const px = bounds.x + Math.cos(it.angle) * it.speed * elapsed * (1 - k * 0.25);
            const py =
              bounds.y +
              Math.sin(it.angle) * it.speed * elapsed * (1 - k * 0.25) +
              110 * elapsed * elapsed;
            const sc = it.size * (1 - easeInCubic(clamp((k - 0.5) / 0.5, 0, 1)));
            if (sc < 0.3) continue;
            c.save();
            c.globalAlpha = 1 - easeInCubic(clamp((k - 0.55) / 0.45, 0, 1));
            c.translate(px, py);
            c.rotate(it.spin * elapsed + it.angle);
            c.fillStyle = col;
            c.strokeStyle = t.bracketColor;
            c.lineWidth = 1;
            c.beginPath();
            c.moveTo(0, -sc);
            c.lineTo(sc * 0.75, 0);
            c.lineTo(0, sc);
            c.lineTo(-sc * 0.75, 0);
            c.closePath();
            c.fill();
            c.stroke();
            c.restore();
          }
        },
        onComplete: shOpts.onComplete,
      };
    },

    ticks(id, bounds, effIntensity, tkOpts = {}) {
      const durationSec = Math.max(0.1, (tkOpts.duration ?? 340) / 1000);
      const count = Math.max(1, tkOpts.count ?? 4);
      const radius = tkOpts.radius ?? 14;
      const length = (tkOpts.length ?? 10) * effIntensity;
      const dir = tkOpts.direction ?? -Math.PI / 2;
      const fan = tkOpts.fan ?? 0.5;

      return {
        id,
        kind: 'ticks',
        visual: true,
        particleCount: 0,
        elapsed: 0,
        durationSec,
        step(_dt, elapsed) {
          return elapsed < durationSec;
        },
        draw(c, k, t) {
          const a = easeOutCubic(clamp(k / 0.5, 0, 1));
          const b = easeInCubic(clamp((k - 0.4) / 0.6, 0, 1));
          c.globalAlpha = 1 - k * 0.8;
          c.strokeStyle = tkOpts.color ?? t.primary;
          c.lineWidth = 2;
          c.beginPath();
          for (let i = 0; i < count; i++) {
            const ang = dir + (i - (count - 1) / 2) * fan;
            const r0 = radius + length * b * 1.2;
            const r1 = radius + length * a * 1.2;
            if (r1 - r0 < 0.6) continue;
            c.moveTo(bounds.x + Math.cos(ang) * r0, bounds.y + Math.sin(ang) * r0);
            c.lineTo(bounds.x + Math.cos(ang) * r1, bounds.y + Math.sin(ang) * r1);
          }
          c.stroke();
        },
        onComplete: tkOpts.onComplete,
      };
    },

    notice(id, bounds, _effIntensity, nOpts = {}) {
      const durationSec = Math.max(0.2, (nOpts.duration ?? 850) / 1000);
      const label = `[${(nOpts.label ?? 'SYSTEM').toUpperCase()}]`;

      return {
        id,
        kind: 'notice',
        visual: true,
        particleCount: 0,
        elapsed: 0,
        durationSec,
        step(_dt, elapsed) {
          return elapsed < durationSec;
        },
        draw(c, k, t) {
          const enter = easeOutCubic(clamp(k / 0.18, 0, 1));
          const exit = 1 - easeInCubic(clamp((k - 0.72) / 0.28, 0, 1));
          const py = bounds.y - k * 14;
          const accent = nOpts.color ?? t.bracketColor;
          c.globalAlpha = exit;
          c.font = '700 11px ui-monospace, SFMono-Regular, Menlo, monospace';
          const tw = c.measureText(label).width;
          const pw = tw + 16;
          const ph = 22;
          c.translate(bounds.x, py);
          const s = 0.88 + 0.12 * enter;
          c.scale(s, s);
          c.fillStyle = t.surface;
          c.strokeStyle = accent;
          c.lineWidth = 1.4;
          c.fillRect(-pw / 2, -ph / 2, pw, ph);
          c.strokeRect(-pw / 2, -ph / 2, pw, ph);
          c.fillStyle = nOpts.color ?? t.foreground;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(label, 0, 0.5);
        },
        onComplete: nOpts.onComplete,
      };
    },
  };

  const buildEffect = <K extends MonarchEffectType>(
    id: EffectId,
    effect: K,
    rawOptions?: MonarchEffectOptionsMap[K],
  ): ActiveEffect => {
    const opts: BaseEffectOptions = rawOptions ?? {};
    const bounds = resolveBounds(opts);
    const effIntensity = clamp((opts.intensity ?? 1) * intensity, 0, 2);
    return builders[effect](id, bounds, effIntensity, rawOptions);
  };

  return {
    play<K extends MonarchEffectType>(
      effect: K,
      effectOptions?: MonarchEffectOptionsMap[K],
    ): EffectId {
      const id: EffectId = `mc-fx-${String(++idCounter)}`;
      if (destroyed || !enabled) {
        effectOptions?.onComplete?.();
        return id;
      }

      if (effect !== 'spring' && isReducedMotionActive()) {
        effectOptions?.onComplete?.();
        return id;
      }

      if (effect === 'spring' && motion === 'off') {
        const spOpts: SpringEffectOptions = effectOptions ?? {};
        spOpts.onUpdate?.(spOpts.to ?? 1, 0);
        spOpts.onComplete?.();
        return id;
      }

      const instance = buildEffect(id, effect, effectOptions);
      if (instance.visual) {
        ensureCanvas();
      }
      active.set(id, instance);
      startLoop();
      return id;
    },

    stop(effectId: EffectId): boolean {
      const existing = active.get(effectId);
      if (!existing) return false;
      active.delete(effectId);
      existing.onComplete?.();
      if (active.size === 0) {
        stopLoop();
        clearCanvas();
      }
      return true;
    },

    stopAll(): void {
      const items = Array.from(active.values());
      active.clear();
      stopLoop();
      clearCanvas();
      for (const item of items) {
        item.onComplete?.();
      }
    },

    setEnabled(next: boolean): void {
      enabled = next;
      if (!enabled) {
        this.stopAll();
      }
    },

    isEnabled(): boolean {
      return enabled;
    },

    setIntensity(value: number): void {
      if (Number.isFinite(value)) {
        intensity = clamp(value, 0, 2);
      }
    },

    getIntensity(): number {
      return intensity;
    },

    setMotion(mode: MotionPreference): void {
      motion = mode;
      if (mode === 'off' || mode === 'reduced') {
        for (const item of Array.from(active.values())) {
          if (item.visual) {
            this.stop(item.id);
          }
        }
      }
    },

    getMotion(): MotionPreference {
      return motion;
    },

    advance(deltaTimeSeconds: number): void {
      if (destroyed || active.size === 0) return;
      stepAndRender(deltaTimeSeconds);
    },

    getActiveCount(): number {
      return active.size;
    },

    isRunning(): boolean {
      return rafId !== null;
    },

    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      this.stopAll();
      detachListeners();
      if (ownedCanvas && ownedCanvas.parentNode) {
        ownedCanvas.parentNode.removeChild(ownedCanvas);
      }
      ownedCanvas = null;
      canvas = null;
      ctx = null;
    },
  };
}
