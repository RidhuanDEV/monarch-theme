# Changelog

All notable changes to **Monarch Theme** are documented in this file.
Versioning follows [Semantic Versioning](https://semver.org/) managed via Changesets.

## [0.1.0] - 2026-12-04

### Added

- **Monorepo Foundation (`pnpm` workspaces):**
  - Shared strict TypeScript configuration (`tsconfig.base.json`), ESLint (`strictTypeChecked`, zero `any`, zero `as` casts), Prettier, and Changesets setup.
  - Preserved all 34 legacy standalone Vanilla Web Components (`wc:check` / `wc:test`).
- **`@monarch/core`:**
  - Hierarchical `--mc-*` semantic & signature CSS tokens (`monarch.css`) for Dark and Light themes, plus optional Tailwind CSS v4 `@theme` bridge (`monarch-tailwind.css`).
  - SSR-safe damped harmonic `Spring` physics, `theme.ts` helpers, opt-in WebAudio `MonarchAudio` (8 procedural cues, default OFF), and Canvas 2D `MonarchFX` engine (8 primitives, zero idle animation loop, `prefers-reduced-motion` compliant).
- **`@monarch/react`:**
  - `MonarchProvider` (powered by `useSyncExternalStore`) and `useMonarch` hook.
  - Native Top Layer accessible components with `'use client'` boundaries: `Button`, `Select`, `Popover`, and `Dialog` verified with `axe-core`.
- **Registry & CLI (`monarch-ui`):**
  - Canonical shadcn-compatible JSON registry pipeline (`scripts/build-registry.ts`, `scripts/validate-registry.ts`).
  - `monarch-ui` CLI (`init`, `add`, `list`, `search`, `info`, `diff`, `doctor`) with strict payload schema validation and path/symlink traversal protection.
  - Multi-framework consumer verification fixtures (`fixtures/vite-consumer`, `fixtures/next-consumer`, `fixtures/vanilla-consumer`) and `scripts/verify-distribution.ts`.
- **Interactive Docs (`apps/docs`):**
  - React + Vite + Tailwind CSS v4 + React Router + lazy Shiki documentation site.
  - Homepage, Getting Started & Guides (`/docs/*`), searchable Components Index (`/components`), full 13-section Component Detail pages (`/components/:slug`), Theme Playground (`/themes`), Effect Playground (`/engine/playground`), global `Cmd+K` / `Ctrl+K` search, and static `/r/*.json` endpoints synced via `scripts/generate-docs.ts`.
- **Governance & CI:**
  - `docs/ARCHITECTURE.md`, `docs/DESIGN-SYSTEM.md`, `docs/COMPONENT-STANDARDS.md`, `docs/REGISTRY-SPEC.md`, `docs/CONTRIBUTING.md`.
  - GitHub Actions CI (`.github/workflows/ci.yml`) and gated manual release workflow (`.github/workflows/release.yml`).
