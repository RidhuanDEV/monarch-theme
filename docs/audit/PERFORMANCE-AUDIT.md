# Monarch Theme — Performance & Bundle Audit (Phase 0 Baseline)

**Audit Date:** 2026-12-17  
**Environment:** Ubuntu 24.04 Linux VM, Node.js 22, pnpm 12.26.0, Vite 8.4.1 (Rolldown), Vitest 5.1.2.

## 1. Baseline Build & Bundle Metrics (Measured)

| Artifact / Package |              Total `dist/` Size | Key Runtime Files                                                                                                                               | Notes                                                                                                                                                        |
| ------------------ | ------------------------------: | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@monarch/core`    | 168 KB (incl. `.d.ts` + `.map`) | `monarch-fx.js` (26 KB), `monarch.css` (11 KB), `audio.js` (6.4 KB), `theme.js` (5.3 KB), `spring.js` (3.6 KB), `monarch-tailwind.css` (1.8 KB) | Zero runtime dependencies; clean subpath exports for tree-shaking                                                                                            |
| `@monarch/react`   | 224 KB (incl. `.d.ts` + `.map`) | `components.css` (13 KB), `index.js` (670 B), per-component ESM modules                                                                         | Subpath exports (`./button`, `./dialog`, `./popover`, `./select`, `./provider`) preserve tree-shaking                                                        |
| `monarch-ui` (CLI) | 184 KB (incl. `.d.ts` + `.map`) | Zero-dependency Node ESM                                                                                                                        | Fast cold start                                                                                                                                              |
| `@monarch/docs`    |                          5.9 MB | `index-*.js` (559.27 KB raw / 152.47 KB gzip), `index-*.css`, lazy Shiki language/theme chunks                                                  | **Vite warning:** main chunk (`559.27 KB`) exceeds 500 KB threshold; `shiki` emits ~100+ language/theme grammar chunks (`cpp` 785 KB raw, `wasm` 212 KB raw) |

## 2. Baseline Test Execution Timings (Measured)

- `packages/cli` (4 tests): `866 ms`
- `packages/core` (15 tests): `1.25 s`
- `packages/react` (6 tests, happy-dom + axe): `1.82 s`
- `apps/docs` (7 tests, happy-dom): `4.04 s`
- `apps/docs` Vite production build: `1.03 s – 1.23 s`

## 3. Identified Performance Opportunities

1. **Docs Main Bundle Splitting (`559 KB` warning):**
   - `apps/docs` eagerly bundles route pages (`ThemePlaygroundPage`, `EffectPlaygroundPage`, `ComponentDetailPage`, `DocGuidePage`) into a single `index-*.js` entry chunk.
   - **Action:** Route-level `React.lazy()` + `Suspense` and targeted Shiki language/theme subsetting (`tsx`, `ts`, `css`, `bash`, `json` + `github-dark`/`github-light`) will dramatically shrink both main chunk and total `dist/` output.
2. **Canvas VFX Engine (Already Optimized):**
   - Zero idle `requestAnimationFrame` when `active.size === 0` (verified in live browser telemetry: `Loop: idle (0 RAF)`).
   - DPR capped at `2`; particle budget capped at `120`; pauses automatically on `visibilitychange`.
3. **Enterprise Data Table & Large Lists (Upcoming Phase 4 Benchmarks):**
   - No virtualization or benchmark harness exists yet for 1,000 / 10,000 / 100,000 rows, large trees, or real-time log streams.
   - **Action:** Implement reproducible benchmark suite under `benchmarks/` before making any large-dataset performance claims.
4. **React Subpath Exports:**
   - As new components and heavy modules (DataTable, Charts, Editors, Workflow) are added, every heavy module MUST live behind independent subpath exports (`@monarch/react/data-table`, `@monarch/react/charts`, etc.) so core consumers pay zero bundle cost.

## 4. Post Phase 1–9 Measured Improvements (2026-12-17)

- **Docs Main Entry Chunk:** Reduced from `559.27 kB` (`152.47 kB` gzip) to `356.72 kB` (`110.52 kB` gzip) via route-level `React.lazy` splitting in `apps/docs/src/app/App.tsx`.
- **Fine-Grained Shiki Subsetting (`CodeBlock.tsx`):** Replaced `shiki/bundle/web` (100+ languages + Oniguruma WASM) with `shiki/core` + `shiki/engine/javascript` + 5 grammars (`tsx`, `ts`, `bash`, `css`, `json`) and 2 themes (`github-dark`, `github-light`). Total `apps/docs/dist` dropped from **`5.9 MB` down to `2.8 MB` (-52.5%)**, eliminating `cpp` (`785 kB`), `wasm` (`212 kB`), `php`, `blade`, and all Vite `> 500 kB` chunk warnings (`built in 1.19s`).
- **Subpath Tree-Shaking Exports:** Added independent subpath entrypoints in `packages/react/package.json` including `./data-table`, `./charts`, `./forms`, `./enterprise`, and `./blocks`.
- **DataTable Virtualization & Benchmarks:** Implemented `computeVirtualWindow` + `manualMode` server-side contract in `packages/react/src/components/data-table.tsx` and verified `1,000`, `10,000`, and `100,000`-row workloads (`<= 0.004 ms` virtual window slice, constant `22` DOM rows). Full hardware details and timings are recorded in [BENCHMARK-REPORT.md](./BENCHMARK-REPORT.md).
