# ADR 0003 — Single-Source-of-Truth Registry & Tree-Shakeable Subpath Exports

- **Status:** Accepted
- **Date:** 2026-12-17

## Context

Enterprise teams adopt design systems in two ways: versioned npm packages (`@monarch/react`) and shadcn-style source ownership (`npx shadcn@latest add @monarch/<item>`). Duplicating component implementations between packages and registry files causes rapid drift.

## Decision

1. Maintain all canonical component implementations once in `packages/core/src/*` and `packages/react/src/*`.
2. Generate all 22 shadcn-compatible JSON manifests (`registry/generated/*.json`, `apps/docs/public/r/*.json`) deterministically via `scripts/build-registry.ts`, rewriting workspace imports into local `@/` aliases and validating zero drift + valid dependency DAGs in `scripts/validate-registry.ts`.
3. Expose heavy domain modules behind dedicated subpath exports in `packages/react/package.json` (`./data-table`, `./charts`, `./forms`, `./enterprise`, `./blocks`) with `"sideEffects": ["**/*.css"]`.

## Consequences

- Zero source drift between npm packages, CLI installations, and documentation code previews.
- Core consumers importing `@monarch/react/button` pay zero bundle cost for charts, DataTable, or enterprise blocks.
