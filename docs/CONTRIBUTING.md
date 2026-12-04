# Contributing to Monarch Theme

Thank you for helping improve **Monarch Theme**. Every contribution is held to strict TypeScript, accessibility, and zero-drift registry standards.

## Prerequisites

- Node.js `>= 20`
- `pnpm` (`12.x` recommended, or `npx pnpm@12.26.0`)

## Local Setup

```bash
pnpm install
pnpm build
pnpm dev
```

## Engineering Standards

1. **Strict TypeScript:**
   - Zero `any`, zero `@ts-ignore` / `@ts-expect-error`, and zero type assertions (`as Type`, except `as const`).
   - Narrow external inputs (JSON, CLI payloads, storage values) with explicit runtime type guards.
2. **Accessibility (WCAG 2.2 AA):**
   - Every interactive control implements all 5 states (`default`, `hover`, `active`, `:focus-visible`, `disabled`).
   - Overlays use native Top Layer primitives (`<dialog>.showModal()` or Popover API) with keyboard navigation and focus restoration.
   - Add `axe-core` assertions and keyboard tests in `packages/react/tests/`.
3. **Dark & Light Theme Parity:**
   - Bind component styles strictly to `--mc-*` semantic tokens — never hardcode theme-clashing hex values.
4. **Progressive Enhancement:**
   - Canvas VFX must stay idle (`0` active `requestAnimationFrame` loops) when no effect is playing and respect `prefers-reduced-motion` / `motion="off"`.
   - Audio cues must remain muted by default until explicitly enabled by the user.
5. **Single Source of Truth for Registry & Docs:**
   - Never hand-edit `registry/generated/*`, `apps/docs/public/r/*`, or `apps/docs/src/generated/*`.
   - After editing a component or `registry/metadata/items.json`, regenerate with:
     ```bash
     pnpm build:registry
     pnpm validate:registry
     ```

## Required Checks Before Opening a PR

```bash
pnpm format:check
pnpm check
pnpm validate:registry
pnpm wc:check
pnpm wc:test
```

## Versioning & Releases

Run `pnpm changeset` to record user-facing package changes. Releases are triggered manually via the protected GitHub Actions release workflow after maintainer approval.
