# Monarch Theme — Design System Audit (Phase 0)

**Audit Date:** 2026-12-17  
**Inspected Sources:** `packages/core/src/monarch.css`, `packages/core/src/monarch-tailwind.css`, `packages/core/src/theme.ts`, `packages/react/src/styles/components.css`, `packages/react/src/providers/monarch-provider.tsx`, `apps/docs/src/routes/ThemePlaygroundPage.tsx`, and live site (`https://monarch-theme-zshwayzeva-ue.a.run.app`).

## 1. Strengths to Preserve

1. **Distinctive Brand Identity:** Deep navy dark surfaces (`#040810`, `#071020`, `#0b1629`), crisp light paper (`#f4f7fb`, `#ffffff`), cyan (`#5fd0ff` / `#0369a1`) + indigo (`#818cf8` / `#4338ca`) accent pair, sharp geometric radius (`4px`), and subtle HUD brackets.
2. **Collision-Free CSS Architecture:** `@layer monarch.tokens, monarch.base, monarch.utilities` with `:where(...)` selectors and `--mc-*` prefix prevents conflicts with host apps or Tailwind/shadcn tokens.
3. **Tailwind CSS v4 Bridge:** `monarch-tailwind.css` exposes `--color-mc-*` cleanly without hijacking consumer `--color-background`.
4. **Scoped Theme Polarity:** `[data-mc-theme="light"]` and `[data-mc-theme="dark"]` already support container-level polarity switching.

## 2. Token & Theme Engine Gaps

| Area                                          | Current State                                                                                       | Required Enterprise Enhancement                                                                                                                                                                                                                                                        |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Color Tokens                                  | Primitive navy/slate/cyan/indigo + 23 semantic tokens                                               | Add chart/data-viz palette (`--mc-chart-1..8`), overlay/backdrop token (`--mc-overlay`), surface elevated (`--mc-surface-elevated`), focus ring width/offset tokens, alpha/opacity scales, and High-Contrast palette (`[data-mc-contrast="high"]` & `@media (prefers-contrast: more)`) |
| Typography Tokens                             | 6 sizes (`xs`..`2xl`), 4 weights, 3 leadings                                                        | Add `3xl`/`4xl` display sizes, letter-spacing tokens (`--mc-tracking-tight/normal/wide/wider`), tabular numeral helper                                                                                                                                                                 |
| Layout & Visual Tokens                        | Space 1..12, radius, 3 shadows, 6 z-index layers                                                    | Add border widths (`--mc-border-width`, `--mc-border-width-thick`), icon sizes (`--mc-icon-xs..xl`), component heights (`--mc-control-xs..xl`), container max-widths, elevation tokens, and density multipliers (`compact`, `comfortable`, `spacious`)                                 |
| Theme Engine (`theme.ts` & `MonarchProvider`) | Theme mode (`dark`/`light`/`system`), motion, VFX, SFX                                              | Add `density`, `contrast`, `dir` (`ltr`/`rtl`), `preset`, `customTokens`, nested `scoped` provider mode, validated JSON theme schema (`parseThemeConfig` / `serializeThemeConfig`), CSS variable generator, and WCAG contrast ratio calculator (`getContrastRatio`)                    |
| Hardcoded Values                              | `packages/react/src/styles/components.css` hardcodes `rgba(4, 8, 16, 0.72)` for dialog `::backdrop` | Replace with semantic `--mc-overlay` token                                                                                                                                                                                                                                             |

## 3. Verified Live-Site & Docs Drift Defects

1. **Token Naming Drift in Docs & Theme Playground:**
   - `apps/docs/src/routes/ThemePlaygroundPage.tsx`, `DocGuidePage.tsx`, and `component-examples.tsx` reference `--mc-glow-color`, `--mc-surface-elevated`, `--mc-vfx-primary`, `--mc-vfx-secondary`, and `--mc-duration-normal`.
   - Canonical `packages/core/src/monarch.css` uses `--mc-glow`, `--mc-surface`, `--mc-bracket-color`, `--mc-scan-color`, `--mc-spark-color`, and `--mc-motion-duration`.
2. **Code Snippet API Drift in `DocGuidePage.tsx`:**
   - Lists `createSpring({ from: 0, to: 1 })` instead of `{ initialValue: 0, target: 1 }`.
   - Lists `audio.setEnabled(true)` / `audio.play('confirm')` and cues `notify`/`levelUp` instead of `audio.setSfxEnabled(true)` / `audio.playSfx('confirm')` and cues `'notification'`/`'confirm'`.
3. **Responsive Header & Filter Defects (Verified in Live Browser):**
   - `768px` (tablet): Hamburger menu and desktop nav links both appear; `Search docs... Ctrl K` overlaps `Components`, `Themes`, and `Engine` nav links and wraps to 2 lines.
   - `768px` (`/components`): `Filter components...` search input collapses to ~45px width beside category chips.
   - `375px` (mobile): `MONARCH UI` brand link overlaps the search button, clipping `"UI"` to `"MONARCH U"`.
4. **Theme Builder Gaps (`/themes`):**
   - Missing validated JSON import/export, WCAG contrast ratio validation badges, density/contrast/RTL live preview controls, and realistic dashboard preview.
