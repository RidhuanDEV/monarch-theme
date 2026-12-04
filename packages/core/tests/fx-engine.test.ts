// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';

import { createMonarchFX, type MonarchEffectType } from '../src/monarch-fx.js';

describe('MonarchFX Engine (DOM lifecycle, cancellation, reduced motion, cleanup)', () => {
  it('runs lifecycle for all 8 effect primitives and completes cleanly', () => {
    const fx = createMonarchFX({ enabled: true, motion: 'system' });
    const primitives: readonly MonarchEffectType[] = [
      'brackets',
      'ring',
      'sparks',
      'scan',
      'shards',
      'ticks',
      'notice',
      'spring',
    ];

    let completed = 0;
    let lastSpringVal = 0;

    for (const kind of primitives) {
      if (kind === 'spring') {
        fx.play('spring', {
          from: 0,
          to: 1,
          onUpdate: (v) => {
            lastSpringVal = v;
          },
          onComplete: () => {
            completed++;
          },
        });
      } else {
        fx.play(kind, {
          x: 120,
          y: 80,
          duration: 200,
          onComplete: () => {
            completed++;
          },
        });
      }
    }

    expect(fx.getActiveCount()).toBe(primitives.length);
    for (let i = 0; i < 60; i++) {
      fx.advance(0.03);
    }

    expect(fx.getActiveCount()).toBe(0);
    expect(fx.isRunning()).toBe(false);
    expect(completed).toBe(primitives.length);
    expect(lastSpringVal).toBe(1);
    fx.destroy();
  });

  it('supports stopping individual effects and stopAll()', () => {
    const fx = createMonarchFX();
    const onStop = vi.fn();
    const id1 = fx.play('ring', { duration: 1000, onComplete: onStop });
    const id2 = fx.play('scan', { duration: 1000 });

    expect(fx.getActiveCount()).toBe(2);
    expect(fx.stop(id1)).toBe(true);
    expect(fx.stop(id1)).toBe(false);
    expect(onStop).toHaveBeenCalledTimes(1);
    expect(fx.getActiveCount()).toBe(1);

    fx.stopAll();
    expect(fx.getActiveCount()).toBe(0);
    expect(fx.stop(id2)).toBe(false);
    fx.destroy();
  });

  it('respects reduced motion and motion off settings', () => {
    const fx = createMonarchFX({ motion: 'reduced' });
    const done = vi.fn();
    fx.play('sparks', { onComplete: done });
    expect(fx.getActiveCount()).toBe(0);
    expect(done).toHaveBeenCalledTimes(1);

    fx.setMotion('off');
    let springFinal = 0;
    fx.play('spring', {
      from: 0,
      to: 42,
      onUpdate: (v) => {
        springFinal = v;
      },
    });
    expect(springFinal).toBe(42);
    expect(fx.getActiveCount()).toBe(0);
    fx.destroy();
  });

  it('cleans up owned canvas safely across StrictMode double mount/unmount cycles', () => {
    const first = createMonarchFX();
    first.play('brackets', { x: 50, y: 50 });
    expect(document.querySelectorAll('canvas[data-monarch-fx-canvas="true"]').length).toBe(1);
    first.destroy();
    first.destroy(); // idempotent
    expect(document.querySelectorAll('canvas[data-monarch-fx-canvas="true"]').length).toBe(0);

    const second = createMonarchFX();
    second.play('ring', { x: 60, y: 60 });
    expect(document.querySelectorAll('canvas[data-monarch-fx-canvas="true"]').length).toBe(1);
    second.destroy();
    expect(document.querySelectorAll('canvas[data-monarch-fx-canvas="true"]').length).toBe(0);
  });

  it('degrades gracefully when Canvas 2D getContext returns null', () => {
    const canvas = document.createElement('canvas');
    canvas.getContext = vi.fn(() => null);
    const fx = createMonarchFX({ canvas });

    expect(() => {
      fx.play('shards', { x: 20, y: 20, duration: 120 });
      fx.advance(0.05);
      fx.advance(0.05);
      fx.advance(0.05);
    }).not.toThrow();
    expect(fx.getActiveCount()).toBe(0);
    fx.destroy();
  });
});
