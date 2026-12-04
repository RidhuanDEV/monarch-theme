# Monarch Theme — Design System Specification

## 1. Visual Direction

Monarch Theme presents a **Futuristic System Interface** with **Dark Fantasy** restraint:

- Deep navy surfaces (`#040810`, `#071020`, `#0b1629`) in Dark mode; crisp high-contrast paper (`#f4f7fb`, `#ffffff`) in Light mode.
- Cyan (`#5fd0ff` dark / `#0369a1` light) primary highlights paired with restrained indigo (`#818cf8` dark / `#4338ca` light) secondary accents.
- Fine geometric borders, corner lock-on brackets, and controlled luminescence suitable for enterprise dashboards, SaaS workspaces, and productivity apps.

## 2. Hierarchical CSS Token Architecture (`--mc-*`)

All tokens live inside `@layer monarch.tokens` in `packages/core/src/monarch.css` using the `--mc-*` namespace so Monarch never collides with host stylesheets or existing shadcn/ui `--background`/`--primary` variables.

### Semantic Tokens

`--mc-background`, `--mc-foreground`, `--mc-surface`, `--mc-surface-hover`, `--mc-card`, `--mc-card-foreground`, `--mc-popover`, `--mc-popover-foreground`, `--mc-primary`, `--mc-primary-foreground`, `--mc-secondary`, `--mc-secondary-foreground`, `--mc-muted`, `--mc-muted-foreground`, `--mc-accent`, `--mc-accent-foreground`, `--mc-border`, `--mc-input`, `--mc-ring`, `--mc-destructive`, `--mc-success`, `--mc-warning`, `--mc-info`.

### Monarch Signature Tokens

`--mc-glow`, `--mc-glow-intensity`, `--mc-aura`, `--mc-bracket-color`, `--mc-scan-color`, `--mc-spark-color`, `--mc-vfx-intensity`, `--mc-motion-duration`, `--mc-radius`.

## 3. Theme Polarity & Scoped Containers

- **Dark (default):** `:root`, `[data-theme="dark"]`, `[data-mc-theme="dark"]`
- **Light:** `[data-theme="light"]`, `[data-mc-theme="light"]` — applies globally on `<html>` or scoped to any container `<div>`.
- **System:** `[data-theme="system"]`, `[data-mc-theme="system"]` — follows `@media (prefers-color-scheme: light)`.
- **Optional Tailwind CSS v4 Bridge:** Import `@monarch/core/tailwind.css` for dedicated `mc-*` utility tokens (`bg-mc-card`, `text-mc-foreground`, `border-mc-border`).

## 4. Accessibility & Motion Rules (WCAG 2.2 AA)

- All decorative canvas layers carry `aria-hidden="true"` and `pointer-events: none`.
- No critical status or form state depends exclusively on color, VFX, or SFX.
- Reduced motion (`prefers-reduced-motion: reduce`, `[data-mc-motion="reduced"]`, `[data-mc-motion="off"]`) disables or collapses non-essential motion without toggling audio settings.
