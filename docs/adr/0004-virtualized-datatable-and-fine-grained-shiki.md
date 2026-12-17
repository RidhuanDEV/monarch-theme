# ADR 0004 — Windowed DataTable Virtualization & Fine-Grained Shiki JS Highlighting

- **Status:** Accepted
- **Date:** 2026-12-17

## Context

1. Enterprise data tables must handle 10k–100k rows without DOM bloat and must support server-side pagination without downloading entire datasets.
2. `@monarch/docs` initially imported `shiki/bundle/web`, bundling 100+ unused language grammars (`cpp` 785 kB, `php`, `blade`, `wasm` 212 kB) for a 5.9 MB `dist/` footprint and Vite `> 500 kB` chunk warnings.

## Decision

1. Implement deterministic O(1) row windowing (`computeVirtualWindow`) and explicit `manualMode` server-side hooks in `DataTable`, verified by a reproducible benchmark script (`scripts/benchmark.ts`) measuring actual 1k / 10k / 100k row workloads (`<= 0.004 ms` slice, constant `22` DOM rows).
2. Replace `shiki/bundle/web` in `apps/docs/src/components/shared/CodeBlock.tsx` with a shared singleton `shiki/core` + `shiki/engine/javascript` highlighter loading only 5 grammars (`tsx`, `ts`, `bash`, `css`, `json`) and 2 themes (`github-dark`, `github-light`).

## Consequences

- Reproducible, evidence-backed performance for large datasets with zero external grid dependencies.
- `apps/docs/dist` shrank from `5.9 MB` to `2.8 MB` (-52.5%), eliminating WASM and all Vite `> 500 kB` chunk warnings.
