# ADR 0002 — Native Browser Top Layer, Semantic HTML, and WCAG 2.2 AA Defaults

- **Status:** Accepted
- **Date:** 2026-12-17

## Context

Custom overlay portals, manual z-index wars, and non-semantic clickable `<div>` elements frequently cause clipping inside overflow containers, broken focus restoration, and screen-reader failures.

## Decision

1. Build modal dialogs on native `<dialog>.showModal()` (`Dialog`, `AlertDialog`, `Drawer`) and floating surfaces on the native Popover API (`popover="manual"` in `Popover` and `Select`).
2. Avoid hardcoded heading levels (`<h3>`, `<h5>`) inside reusable container primitives (`CardTitle`, `AlertTitle`, `EmptyState`) so embedding them never breaks the consuming page's `heading-order`.
3. Provide built-in accessible non-visual alternatives for complex visualizations and drag interactions: `ChartContainer` includes a WCAG HTML `<table>` toggle and `KanbanBoard` includes an explicit keyboard column-move `<select>` on every card.
4. Enforce automated `axe-core` checks across Vitest component suites alongside manual live-browser keyboard verification.

## Consequences

- Zero z-index clipping inside modals or scroll containers and deterministic Escape/focus restoration.
- 0 `axe-core` violations across all tested `@monarch/react` primitives and Phase 8 UI blocks.
