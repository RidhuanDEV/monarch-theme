import { Play, RotateCcw, Square } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';

import {
  createMonarchFX,
  type MonarchEffectType,
  type MonarchFXEngine,
  type MotionPreference,
} from '@monarch/core';

import { CodeBlock } from '@/components/shared/CodeBlock';
import { DocsLayout } from '@/layouts/DocsLayout';

const EFFECT_TYPES: readonly {
  readonly id: MonarchEffectType;
  readonly label: string;
  readonly summary: string;
}[] = [
  { id: 'brackets', label: 'brackets', summary: 'Corner HUD lock-on reticle' },
  { id: 'ring', label: 'ring', summary: 'Expanding diamond/circle ripple' },
  { id: 'sparks', label: 'sparks', summary: 'Rising telemetry square particles' },
  { id: 'scan', label: 'scan', summary: 'Bounding-box laser sweep beam' },
  { id: 'shards', label: 'shards', summary: 'Directional geometric burst' },
  { id: 'ticks', label: 'ticks', summary: 'Radial precision calibration ticks' },
  { id: 'notice', label: 'notice', summary: 'Compact floating [LABEL] readout' },
  { id: 'spring', label: 'spring', summary: 'Damped harmonic physics transition' },
];

const MOTION_MODES: readonly MotionPreference[] = ['system', 'reduced', 'off'];

interface PlaygroundParams {
  readonly effect: MonarchEffectType;
  readonly duration: number;
  readonly intensity: number;
  readonly count: number;
  readonly color: string;
  readonly useCustomColor: boolean;
  readonly stiffness: number;
  readonly damping: number;
  readonly motion: MotionPreference;
}

const DEFAULT_PARAMS: PlaygroundParams = {
  effect: 'brackets',
  duration: 520,
  intensity: 1,
  count: 16,
  color: '#38bdf8',
  useCustomColor: false,
  stiffness: 260,
  damping: 22,
  motion: 'system',
};

export function EffectPlaygroundPage() {
  const [params, setParams] = useState<PlaygroundParams>(DEFAULT_PARAMS);
  const [activeCount, setActiveCount] = useState(0);
  const [lastFrameMs, setLastFrameMs] = useState<number | null>(null);
  const [springValue, setSpringValue] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<MonarchFXEngine | null>(null);
  const pollRafRef = useRef<number | null>(null);
  const lastSampleTsRef = useRef<number | null>(null);

  const stopTelemetryPoll = useCallback(() => {
    if (pollRafRef.current !== null) {
      window.cancelAnimationFrame(pollRafRef.current);
      pollRafRef.current = null;
    }
    lastSampleTsRef.current = null;
  }, []);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    syncCanvasSize();
    const engine = createMonarchFX({
      canvas,
      enabled: true,
      intensity: 1,
      motion: 'system',
    });
    engineRef.current = engine;

    const onResize = (): void => {
      syncCanvasSize();
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      stopTelemetryPoll();
      engine.destroy();
      engineRef.current = null;
    };
  }, [stopTelemetryPoll, syncCanvasSize]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setIntensity(params.intensity);
    engine.setMotion(params.motion);
  }, [params.intensity, params.motion]);

  const startTelemetryPoll = useCallback(() => {
    stopTelemetryPoll();
    const tick = (ts: number): void => {
      const engine = engineRef.current;
      if (!engine) return;
      const count = engine.getActiveCount();
      setActiveCount(count);
      if (lastSampleTsRef.current !== null) {
        setLastFrameMs(Number((ts - lastSampleTsRef.current).toFixed(1)));
      }
      lastSampleTsRef.current = ts;
      if (count > 0) {
        pollRafRef.current = window.requestAnimationFrame(tick);
      } else {
        pollRafRef.current = null;
        lastSampleTsRef.current = null;
        setLastFrameMs(null);
      }
    };
    pollRafRef.current = window.requestAnimationFrame(tick);
  }, [stopTelemetryPoll]);

  const playAt = useCallback(
    (point?: { readonly x: number; readonly y: number }) => {
      const engine = engineRef.current;
      const canvas = canvasRef.current;
      if (!engine || !canvas) return;

      syncCanvasSize();
      const rect = canvas.getBoundingClientRect();
      const x = point ? point.x : rect.width / 2;
      const y = point ? point.y : rect.height / 2;
      const colorOpt = params.useCustomColor ? { color: params.color } : {};

      switch (params.effect) {
        case 'brackets':
          engine.play('brackets', {
            x,
            y,
            width: 190,
            height: 68,
            duration: params.duration,
            intensity: params.intensity,
            ...colorOpt,
          });
          break;
        case 'ring':
          engine.play('ring', {
            x,
            y,
            radius: 76,
            duration: params.duration,
            intensity: params.intensity,
            ...colorOpt,
          });
          break;
        case 'sparks':
          engine.play('sparks', {
            x,
            y,
            count: params.count,
            duration: params.duration,
            intensity: params.intensity,
            ...colorOpt,
          });
          break;
        case 'scan':
          engine.play('scan', {
            x,
            y,
            width: 220,
            height: 84,
            duration: params.duration,
            intensity: params.intensity,
            ...colorOpt,
          });
          break;
        case 'shards':
          engine.play('shards', {
            x,
            y,
            count: params.count,
            duration: params.duration,
            intensity: params.intensity,
            ...colorOpt,
          });
          break;
        case 'ticks':
          engine.play('ticks', {
            x,
            y,
            count: params.count,
            radius: 56,
            duration: params.duration,
            intensity: params.intensity,
            ...colorOpt,
          });
          break;
        case 'notice':
          engine.play('notice', {
            x,
            y,
            label: 'SYSTEM READY',
            duration: params.duration,
            intensity: params.intensity,
            ...colorOpt,
          });
          break;
        case 'spring':
          setSpringValue(0);
          engine.play('spring', {
            from: 0,
            to: 1,
            stiffness: params.stiffness,
            damping: params.damping,
            onUpdate: (val) => {
              setSpringValue(val);
            },
          });
          break;
      }

      setActiveCount(engine.getActiveCount());
      if (engine.getActiveCount() > 0) {
        startTelemetryPoll();
      }
    },
    [params, startTelemetryPoll, syncCanvasSize],
  );

  const handleStop = (): void => {
    engineRef.current?.stopAll();
    stopTelemetryPoll();
    setActiveCount(0);
    setLastFrameMs(null);
  };

  const handleReset = (): void => {
    handleStop();
    setParams(DEFAULT_PARAMS);
    setSpringValue(0);
  };

  const handleCanvasClick = (event: MouseEvent<HTMLCanvasElement>): void => {
    const rect = event.currentTarget.getBoundingClientRect();
    playAt({ x: event.clientX - rect.left, y: event.clientY - rect.top });
  };

  const generatedSnippet = useMemo(() => {
    const colorLine = params.useCustomColor ? `\n  color: '${params.color}',` : '';
    if (params.effect === 'spring') {
      return `import { createMonarchFX } from '@monarch/core';

const fx = createMonarchFX({ motion: '${params.motion}', intensity: ${params.intensity.toFixed(1)} });
fx.play('spring', {
  from: 0,
  to: 1,
  stiffness: ${String(params.stiffness)},
  damping: ${String(params.damping)},
  onUpdate: (value, velocity) => {
    // Apply physics scalar to transform or canvas state
  },
});`;
    }

    const extraLine =
      params.effect === 'sparks' || params.effect === 'shards' || params.effect === 'ticks'
        ? `\n  count: ${String(params.count)},`
        : params.effect === 'notice'
          ? `\n  label: 'SYSTEM READY',`
          : '';

    return `import { createMonarchFX } from '@monarch/core';

const fx = createMonarchFX({ motion: '${params.motion}', intensity: ${params.intensity.toFixed(1)} });
fx.play('${params.effect}', {
  target: element,
  duration: ${String(params.duration)},
  intensity: ${params.intensity.toFixed(1)},${extraLine}${colorLine}
});`;
  }, [params]);

  return (
    <DocsLayout>
      <div className="mx-auto flex max-w-6xl flex-col gap-8 pb-12">
        <header className="flex flex-col gap-2 border-b border-[var(--mc-border)] pb-6">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--mc-primary)]">
            Monarch Engine
          </p>
          <h1 className="font-[var(--mc-font-display)] text-3xl font-bold text-[var(--mc-foreground)] sm:text-4xl">
            Effect Playground
          </h1>
          <p className="text-sm text-[var(--mc-muted-foreground)]">
            Test all 8 <code className="font-mono">@monarch/core</code> Canvas 2D &amp; Spring
            primitives, inspect reduced-motion behavior, and copy the exact TypeScript invocation.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          {/* Controls */}
          <section
            aria-label="Effect controls"
            className="flex flex-col gap-4 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] p-5"
          >
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[var(--mc-muted-foreground)]">
                Primitive
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {EFFECT_TYPES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={params.effect === item.id}
                    onClick={() => {
                      setParams((prev) => ({ ...prev, effect: item.id }));
                    }}
                    className={`mc-focus-ring rounded-[var(--mc-radius-xs)] border px-2.5 py-2 text-left font-mono text-xs transition-colors ${
                      params.effect === item.id
                        ? 'border-[var(--mc-primary)] bg-[var(--mc-secondary)] font-bold text-[var(--mc-primary)]'
                        : 'border-[var(--mc-border)] bg-[var(--mc-background)] text-[var(--mc-foreground)] hover:border-[var(--mc-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[var(--mc-muted-foreground)]">
                {EFFECT_TYPES.find((e) => e.id === params.effect)?.summary}
              </p>
            </div>

            <label className="flex flex-col gap-1 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--mc-muted-foreground)]">Duration</span>
                <span className="font-mono">{params.duration}ms</span>
              </div>
              <input
                type="range"
                min={150}
                max={1600}
                step={20}
                value={params.duration}
                onChange={(e) => {
                  setParams((prev) => ({ ...prev, duration: Number(e.target.value) }));
                }}
              />
            </label>

            <label className="flex flex-col gap-1 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--mc-muted-foreground)]">Intensity</span>
                <span className="font-mono">{params.intensity.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={2}
                step={0.1}
                value={params.intensity}
                onChange={(e) => {
                  setParams((prev) => ({ ...prev, intensity: Number(e.target.value) }));
                }}
              />
            </label>

            {params.effect === 'sparks' ||
            params.effect === 'shards' ||
            params.effect === 'ticks' ? (
              <label className="flex flex-col gap-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--mc-muted-foreground)]">Particle / Tick Count</span>
                  <span className="font-mono">{params.count}</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={48}
                  step={1}
                  value={params.count}
                  onChange={(e) => {
                    setParams((prev) => ({ ...prev, count: Number(e.target.value) }));
                  }}
                />
              </label>
            ) : null}

            {params.effect === 'spring' ? (
              <>
                <label className="flex flex-col gap-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[var(--mc-muted-foreground)]">Spring Stiffness</span>
                    <span className="font-mono">{params.stiffness}</span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={600}
                    step={10}
                    value={params.stiffness}
                    onChange={(e) => {
                      setParams((prev) => ({ ...prev, stiffness: Number(e.target.value) }));
                    }}
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[var(--mc-muted-foreground)]">Spring Damping</span>
                    <span className="font-mono">{params.damping}</span>
                  </div>
                  <input
                    type="range"
                    min={6}
                    max={60}
                    step={1}
                    value={params.damping}
                    onChange={(e) => {
                      setParams((prev) => ({ ...prev, damping: Number(e.target.value) }));
                    }}
                  />
                </label>
              </>
            ) : (
              <div className="flex items-center justify-between gap-2 text-xs">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={params.useCustomColor}
                    onChange={(e) => {
                      setParams((prev) => ({ ...prev, useCustomColor: e.target.checked }));
                    }}
                  />
                  <span>Override color</span>
                </label>
                <input
                  type="color"
                  aria-label="Override effect color"
                  disabled={!params.useCustomColor}
                  value={params.color}
                  onChange={(e) => {
                    setParams((prev) => ({ ...prev, color: e.target.value }));
                  }}
                  className="h-6 w-10 cursor-pointer border-0 bg-transparent disabled:opacity-40"
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5 text-xs">
              <span className="font-semibold text-[var(--mc-muted-foreground)]">
                Motion Policy (Reduced Motion Demo)
              </span>
              <div className="grid grid-cols-3 gap-1">
                {MOTION_MODES.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={params.motion === mode}
                    onClick={() => {
                      setParams((prev) => ({ ...prev, motion: mode }));
                    }}
                    className={`mc-focus-ring rounded-[var(--mc-radius-xs)] border py-1.5 font-mono text-xs capitalize ${
                      params.motion === mode
                        ? 'border-[var(--mc-primary)] bg-[var(--mc-secondary)] font-bold text-[var(--mc-primary)]'
                        : 'border-[var(--mc-border)] bg-[var(--mc-background)] text-[var(--mc-muted-foreground)]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 border-t border-[var(--mc-border)] pt-3">
              <button
                type="button"
                onClick={() => {
                  playAt();
                }}
                className="mc-focus-ring inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-[var(--mc-radius-xs)] bg-[var(--mc-primary)] px-3 text-xs font-semibold text-[var(--mc-primary-foreground)]"
              >
                <Play size={14} aria-hidden="true" />
                <span>Play</span>
              </button>
              <button
                type="button"
                onClick={handleStop}
                className="mc-focus-ring inline-flex min-h-10 items-center justify-center gap-1.5 rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-background)] px-3 text-xs font-medium text-[var(--mc-foreground)]"
              >
                <Square size={13} aria-hidden="true" />
                <span>Stop</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset playground"
                className="mc-focus-ring inline-flex min-h-10 items-center justify-center rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-background)] px-2.5 text-xs text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)]"
              >
                <RotateCcw size={14} aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* Canvas Stage + Telemetry + Code */}
          <div className="flex min-w-0 flex-col gap-5">
            <div className="overflow-hidden rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--mc-border)] bg-[var(--mc-muted)]/60 px-4 py-2 font-mono text-xs">
                <span className="text-[var(--mc-muted-foreground)]">
                  Click anywhere on stage or press Play
                </span>
                <div className="flex items-center gap-4">
                  <span>
                    Active: <strong className="text-[var(--mc-primary)]">{activeCount}</strong>
                  </span>
                  <span>
                    Loop:{' '}
                    <strong className="text-[var(--mc-foreground)]">
                      {activeCount > 0 ? 'running' : 'idle (0 RAF)'}
                    </strong>
                  </span>
                  <span>
                    Frame Δ:{' '}
                    <strong className="text-[var(--mc-foreground)]">
                      {lastFrameMs !== null ? `${lastFrameMs.toFixed(1)}ms` : 'idle'}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="relative h-[320px] w-full bg-[var(--mc-background)]">
                <canvas
                  ref={canvasRef}
                  onClick={handleCanvasClick}
                  aria-label="MonarchFX interactive canvas stage"
                  className="h-full w-full cursor-crosshair block"
                />
                {params.effect === 'spring' ? (
                  <div className="pointer-events-none absolute inset-x-8 bottom-6 flex flex-col gap-2 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)]/90 p-3">
                    <div className="flex justify-between font-mono text-xs">
                      <span>Spring scalar output</span>
                      <span className="text-[var(--mc-primary)]">{springValue.toFixed(3)}</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--mc-muted)]">
                      <div
                        className="h-full bg-[var(--mc-primary)]"
                        style={{
                          width: `${String(Math.max(0, Math.min(100, springValue * 100)))}%`,
                        }}
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <CodeBlock code={generatedSnippet} language="ts" filename="effect-snippet.ts" />
          </div>
        </div>
      </div>
    </DocsLayout>
  );
}
