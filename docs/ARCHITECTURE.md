# Monarch Theme — Architecture

## 1. Monorepo Boundaries & Dependency Graph

Monarch Theme uses **pnpm workspaces** without extra build orchestration overhead.

```text
@monarch/core (zero runtime deps; CSS tokens + Spring + Canvas 2D VFX + Web Audio)
      ▲
      ├── @monarch/react (Tahap 2: React TSX components, hooks, provider)
      │         ▲
      ├── monarch-ui (Tahap 2: CLI for init/add/list/diff/doctor)
      │
      └── apps/docs (Tahap 3: Interactive documentation & static /r/*.json registry)
```

### Strict Dependency Invariants

1. **`@monarch/core`** MUST NOT import React, Tailwind CSS, CLI utilities, or docs internals.
2. **`@monarch/react`** consumes `@monarch/core` and React peer dependencies only.
3. **`monarch-ui`** consumes registry JSON metadata and never executes remote registry code.
4. **Zero circular workspace dependencies.**
5. **Single Source of Truth:** Canonical component implementations live in `packages/core` and `packages/react`. Registry distribution items (Tahap 2) and documentation previews (Tahap 3) are derived deterministically from canonical sources.

## 2. SSR Safety & Progressive Enhancement

- Importing `@monarch/core` in Node.js or SSR environments accesses zero browser globals (`window`, `document`, `AudioContext`, `localStorage`).
- Visual effects (`createMonarchFX`) mount their overlay `<canvas>` lazily on first playback, stop `requestAnimationFrame` immediately when idle, pause when `document.visibilityState === 'hidden'`, and clean up idempotently on `destroy()` (safe under React StrictMode double mount/unmount).
- Audio (`createMonarchAudio` / `playSfx`) defaults to **OFF**, caps output gain, rate-limits per cue, and degrades cleanly when `AudioContext` is absent or suspended.
- Motion (`system | reduced | off`), VFX (`enabled`), Theme (`dark | light | system`), and SFX (`enabled`) are controlled independently.

## 3. Legacy Standalone Web Components Preservation

The repository preserves the initial standalone `<monarch-*>` Web Component files at root (`core.js`, `*.js`, `tools/build.mjs`, `tools/test.mjs`, `demo.html`, `starter.html`) accessible via `pnpm wc:build`, `pnpm wc:check`, and `pnpm wc:test`.
