# Monarch Theme — Release Readiness Checklist

**Evaluated:** 2026-12-17  
**Target Release:** `v0.2.0` (Enterprise Design System, Interactive Playgrounds, Custom Scrollbars, Shell/Editors/Workflow Modules)

## 1. Build, Type Safety & Code Quality

- [x] `pnpm build` succeeds across all 5 targets (`@monarch/core`, `@monarch/react`, `monarch-ui`, `registry`, `@monarch/docs`) with **zero Vite `> 500 kB` entry chunk warnings**.
- [x] `pnpm typecheck` passes with **0 errors** across all 7 workspace projects + `scripts/tsconfig.json` under `strict`, `exactOptionalPropertyTypes`, and `noUncheckedIndexedAccess`.
- [x] `pnpm lint` passes `eslint . --max-warnings 0` (`strictTypeChecked`, zero `any`, zero `as` type assertions).
- [x] `pnpm format:check` passes Prettier across all packages, docs, fixtures, registry metadata, and scripts.

## 2. Automated Testing & Consumer Verification

- [x] `@monarch/core` Vitest: **18/18 tests passing** (5 files, incl. theme JSON schema, prototype-pollution/CSS-injection rejection, WCAG contrast, springs, VFX, audio, no bare `* {` reset).
- [x] `@monarch/react` Vitest + `axe-core`: **21/21 tests passing** (5 files, **0 `axe-core` WCAG violations** across Core, DataTable, Charts, Advanced Forms, Enterprise Suite, Shell, Editors incl. XSS neutralization, Workflow, and all 6 UI Blocks).
- [x] `monarch-ui` CLI Vitest: **4/4 tests passing** (1 file).
- [x] `@monarch/docs` Vitest: **10/10 tests passing** (all sidebar routes verified without 404, Cmd+K search, `LivePropPlayground`, `/blocks` localization, `/themes` density/contrast/RTL/JSON, Effect Playground, static `/r/*.json` sync).
- [x] Consumer fixtures: `vanilla-consumer`, `vite-consumer`, `next-consumer` (`'use client'` boundary preserved) all pass.
- [x] Source-copy distribution proof (`pnpm verify:distribution`): PASS with zero `@monarch/*` workspace imports.
- [x] Registry validation (`pnpm validate:registry`): **25 items (`v0.2.0`) verified**, zero drift, valid DAG, **27 synced `/r/*.json` & docs artifacts**.
- [x] Legacy Vanilla Web Components (`pnpm wc:check && pnpm wc:test`): **33 core controls + 3 System HUD elements** verified.
- [x] `pnpm pack` tarball verification: `@monarch/core`, `@monarch/react`, and `monarch-ui` pack cleanly with `v0.2.0` metadata and zero `workspace:*` leaks.

## 3. Performance, Security, UX & Accessibility Evidence

- [x] Reproducible 1k / 10k / 100k row DataTable benchmarks executed and recorded in [BENCHMARK-REPORT.md](./audit/BENCHMARK-REPORT.md).
- [x] Bundle optimization completed: fine-grained `shiki/core` + JS regex engine (5 grammars, 0 WASM), `apps/docs/dist` ~`2.9 MB` (down from `5.9 MB`), entry JS ~`111 kB` gzip.
- [x] 100% Monarch-themed docs UI: zero raw `<select>`/`<textarea>`/browser-default range/checkbox controls in `apps/docs/src`, plus scoped custom Monarch scrollbars across core and docs.
- [x] Security review completed and recorded in [SECURITY-AUDIT.md](./SECURITY-AUDIT.md) (incl. zero-XSS `MarkdownRenderer` `javascript:`/`data:` URL neutralization).
- [x] Live browser verification completed across desktop (`1440px`), tablet (`768px`), and mobile (`375px`), dark/light/high-contrast/RTL modes, with zero console errors.

## 4. Documentation & Release Artifacts

- [x] Root [README.md](../README.md) updated for `v0.2.0` (25 registry items, 22 stable component modules + 6 UI blocks).
- [x] [CHANGELOG.md](../CHANGELOG.md) and [MIGRATION-GUIDE.md](./MIGRATION-GUIDE.md) authored and updated for `v0.2.0`.
- [x] Architecture Decision Records documented under [`docs/adr/`](./adr/).
- [x] Persistent checkpoints under [`docs/progress/`](./progress/) and [COMPONENT-COVERAGE-MATRIX.md](./COMPONENT-COVERAGE-MATRIX.md) updated with actual verified counts.
- [x] Root `package.json` includes `"release": "changeset publish"` matching `.github/workflows/release.yml`, plus Git tag & GitHub Release `v0.2.0`.
