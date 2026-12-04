# `@monarch/core`

Framework-agnostic foundation for **Monarch Theme**: hierarchical CSS design tokens (`--mc-*`), Spring Physics engine, Canvas 2D VFX primitives, and opt-in Web Audio synthesizer.

Zero runtime dependencies. 100% SSR-safe. Works in Vanilla TypeScript, React, Next.js, Vue, or Svelte.

## Exports

- `@monarch/core` — Full TypeScript API (`createMonarchFX`, `createSpring`, `createMonarchAudio`, `playSfx`, `applyTheme`, `applyMotion`, `readMonarchTokens`).
- `@monarch/core/styles.css` — Hierarchical `--mc-*` CSS tokens (`@layer monarch.tokens, monarch.base, monarch.utilities`).
- `@monarch/core/tailwind.css` — Optional Tailwind CSS v4 `@theme inline` bridge (`mc-*` color/font/radius utilities, zero collision with shadcn/ui).
- Subpath exports: `@monarch/core/fx`, `@monarch/core/spring`, `@monarch/core/audio`, `@monarch/core/theme`.

## Vanilla TypeScript Usage

```ts
import '@monarch/core/styles.css';
import { applyTheme, createMonarchFX, createSpring, setSfxEnabled, playSfx } from '@monarch/core';

applyTheme('dark');

const fx = createMonarchFX({ enabled: true, intensity: 1, motion: 'system' });
const id = fx.play('brackets', { x: 240, y: 120, width: 160, height: 44, duration: 360 });

// Opt-in audio (OFF by default)
setSfxEnabled(true);
playSfx('confirm');

// Spring physics (stiffness in N/m, damping in N·s/m, mass in kg, dt in seconds)
const spring = createSpring({ initialValue: 0, target: 1, stiffness: 420, damping: 32, mass: 1 });
const next = spring.step(1 / 60);

fx.stop(id);
fx.destroy();
```
