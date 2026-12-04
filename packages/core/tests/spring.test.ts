import { describe, expect, it } from 'vitest';

import { createSpring, Spring } from '../src/spring.js';

describe('Spring physics engine', () => {
  it('converges deterministically to target value within rest threshold', () => {
    const spring = createSpring({
      initialValue: 0,
      target: 100,
      stiffness: 420,
      damping: 32,
      mass: 1,
      restThreshold: 0.01,
    });

    let steps = 0;
    let done = false;
    while (!done && steps < 200) {
      const res = spring.step(1 / 60);
      done = res.done;
      steps++;
    }

    expect(done).toBe(true);
    expect(spring.getValue()).toBe(100);
    expect(spring.getVelocity()).toBe(0);
    expect(steps).toBeLessThan(120);
  });

  it('respects initial velocity and mass', () => {
    const light = new Spring({ initialValue: 0, target: 10, initialVelocity: 80, mass: 0.5 });
    const heavy = new Spring({ initialValue: 0, target: 10, initialVelocity: 80, mass: 3 });

    const lightFirst = light.step(0.016);
    const heavyFirst = heavy.step(0.016);
    expect(Number.isFinite(lightFirst.value)).toBe(true);
    expect(Number.isFinite(heavyFirst.value)).toBe(true);
    expect(lightFirst.value).not.toBe(heavyFirst.value);
  });

  it('remains numerically stable on large frame deltas', () => {
    const spring = createSpring({ initialValue: 0, target: 1, stiffness: 800, damping: 24 });
    const res = spring.step(5);
    expect(Number.isFinite(res.value)).toBe(true);
    expect(Math.abs(res.value)).toBeLessThan(10);
  });
});
