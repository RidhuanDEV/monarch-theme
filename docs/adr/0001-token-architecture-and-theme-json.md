# ADR 0001 — Layered `--mc-*` CSS Token Architecture & Validated JSON Theme Engine

- **Status:** Accepted
- **Date:** 2026-12-17

## Context

Enterprise applications consuming Monarch Theme require dark/light modes, high-contrast modes, density scaling (`compact`, `comfortable`, `spacious`), RTL support, scoped nested themes, and runtime theme import/export without risking CSS injection or prototype pollution.

## Decision

1. Organize all design tokens in `packages/core/src/monarch.css` using CSS `@layer` cascade isolation (`--mc-*` semantic tokens, `--mc-chart-1..8`, `--mc-overlay`, `--mc-surface-elevated`, and density/contrast attribute selectors `[data-mc-density]`, `[data-mc-contrast="high"]`).
2. Standardize theme import/export on a versioned JSON schema (`version: 1`) parsed strictly by `parseThemeConfig` in `packages/core/src/theme.ts`, rejecting non-`--mc-*` keys, prototype keys (`__proto__`, `constructor`, `prototype`), and CSS-injection characters.
3. Provide built-in WCAG 2.2 luminance & contrast calculators (`getContrastRatio`, `meetsWcagAA`, `meetsWcagAAA`) directly in `@monarch/core`.

## Consequences

- Zero hardcoded colors in React component stylesheets; all themes update atomically via CSS variables.
- Safe user-supplied theme JSON persistence and live Theme Builder contrast validation with zero external dependencies.
