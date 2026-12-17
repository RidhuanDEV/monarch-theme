# Monarch Theme — Release Readiness Checklist

**Evaluated:** 2026-12-17  
**Target Release:** Enterprise Design System Enhancement (`v0.2.0` candidate / `main`)

## 1. Build, Type Safety & Code Quality

- [x] `pnpm build` succeeds across all 5 targets (`@monarch/core`, `@monarch/react`, `monarch-ui`, `registry`, `@monarch/docs`) with **zero Vite `> 500 kB` chunk warnings**.
- [x] `pnpm typecheck` passes with **0 errors** across all 7 workspace projects + `scripts/tsconfig.json` under `strict`, `exactOptionalPropertyTypes`, and `noUncheckedIndexedAccess`.
- [x] `pnpm lint` passes `eslint . --max-warnings 0` (`strictTypeChecked`, zero `any`, zero `as` type assertions).
- [x] `pnpm format:check` passes Prettier across all packages, docs, fixtures, registry metadata, and scripts.

## 2. Automated Testing & Consumer Verification

- [x] `@monarch/core` Vitest: **18/18 tests passing** (5 files, incl. theme JSON schema, prototype-pollution/CSS-injection rejection, WCAG contrast, springs, VFX, audio).
- [x] `@monarch/react` Vitest + `axe-core`: **18/18 tests passing** (4 files, **0 `axe-core` WCAG violations** across Core, DataTable, Charts, Advanced Forms, Enterprise Suite, and all 6 UI Blocks).
- [x] `monarch-ui` CLI Vitest: **4/4 tests passing** (1 file).
- [x] `@monarch/docs` Vitest: **9/9 tests passing** (all sidebar routes verified without 404, Cmd+K search, `/blocks` localization, `/themes` density/contrast/RTL/JSON, Effect Playground, static `/r/*.json` sync).
- [x] Consumer fixtures: `vanilla-consumer`, `vite-consumer`, `next-consumer` (`'use client'` boundary preserved) all pass.
- [x] Source-copy distribution proof (`pnpm verify:distribution`): PASS with zero `@monarch/*` workspace imports.
- [x] Registry validation (`pnpm validate:registry`): **22 items verified**, zero drift, valid DAG, 24 synced `/r/*.json` & docs artifacts.
- [x] Legacy Vanilla Web Components (`pnpm wc:check && pnpm wc:test`): **33 core controls + 3 System HUD elements** verified.

## 3. Performance, Security & Accessibility Evidence

- [x] Reproducible 1k / 10k / 100k row DataTable benchmarks executed and recorded in [BENCHMARK-REPORT.md](./audit/BENCHMARK-REPORT.md).
- [x] Bundle optimization completed: `apps/docs/dist` reduced from `5.9 MB` to `2.8 MB` (-52.5%), entry JS reduced from `559.27 kB` to `356.72 kB` (`110.52 kB` gzip).
- [x] Security review completed and recorded in [SECURITY-AUDIT.md](./SECURITY-AUDIT.md).
- [x] Live browser verification completed across desktop (`1440px`), tablet (`768px`), and mobile (`375px`), dark/light/high-contrast/RTL modes, with zero console errors.

## 4. Documentation & Release Artifacts

- [x] Root [README.md](../README.md) modernized for monorepo + legacy Web Components.
- [x] [CHANGELOG.md](../CHANGELOG.md) and [MIGRATION-GUIDE.md](./MIGRATION-GUIDE.md) authored.
- [x] Architecture Decision Records documented under [`docs/adr/`](./adr/).
- [x] Persistent checkpoints under [`docs/progress/`](./progress/) and [COMPONENT-COVERAGE-MATRIX.md](./COMPONENT-COVERAGE-MATRIX.md) updated with actual verified counts.
- [x] Root `package.json` includes `"release": "changeset publish"` matching `.github/workflows/release.yml`.
