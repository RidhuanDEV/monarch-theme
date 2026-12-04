---
name: monarch-theme
description: Build, style or integrate Solo Leveling System HUD Web Components (<monarch-*>) with precision corner lock-on brackets, holographic rings, square data sparks, and accessible Top-Layer overlays using the Monarch VFX core.
---

# Monarch Theme

A Monarch control is a real HTML custom element (button, switch, slider, select, modal, system window) styled like a **Solo Leveling System HUD**: square geometric corners, broken HUD edge bars, phosphor cyan/emerald luminescence on dark surfaces, crisp high-contrast ink on light surfaces, and zero external dependencies.

## 1. Design Rules

1. **Precision over bounce.** Stiff magnetic springs (`Spring`) and clean geometric transforms. Nothing loops idly; animations react only to state transitions or user actions.
2. **State changes are immediate.** Effects (`brackets`, `ring`, `sparks`, `scan`, `shards`, `ticks`, `notice`) only decorate the real state change. Never gate readable labels or form values behind animations.
3. **Top-Layer overlays.** Floating panels (`<monarch-select>`, `<monarch-combobox>`, `<monarch-menu>`, `<monarch-tooltip>`) use `popover="manual"` + viewport-clamped placement so they never clip inside `<dialog>` or `overflow: hidden` ancestors.
4. **Accessible & form-ready.** Every value control implements `ElementInternals` (`static formAssociated = true`) so `new FormData(form)` includes it automatically, and supports full keyboard navigation (`Tab`, arrows, `Enter`/`Space`, `Escape`).
5. **Reduced motion honoured.** `prefers-reduced-motion: reduce` disables canvas drawing and sound synthesis (`fx.calm === true`) while keeping every state change working.

## 2. The Core (`core.js`)

Load any component file or `core.js` directly; `window.MonarchFX` exposes:
- `Spring(x, stiffness, damping)` & `pressy(el)`
- `brackets(x, y, w, h)` — corner lock-on brackets
- `ring(x, y, { r, square })` — diamond or circular telemetry pulse
- `sparks(x, y, { n, spread, speed })` — rising square data particles
- `scan(x, y, w, h)` — horizontal telemetry scan sweep
- `shards(x, y)` & `ticks(x, y)` — geometric rank/completion markers
- `notice(label, x, y)` — compact boxed `[TAG]` badge
- `playSfx(cue)` — opt-in (`MonarchFX.sound = true`) Web Audio synthesizer (`tick`, `lock`, `scan`, `complete`, `levelup`, `error`)
- `Base`, `define`, `esc`, `at`

## 3. CSS Tokens (`--mc-*`)

Override `--mc-acc`, `--mc-bg`, `--mc-card`, `--mc-ink`, `--mc-line`, `--mc-edge`, `--mc-ok`, `--mc-danger` on `:root`, or set `<html data-theme="light">` / `<html data-mc-theme="light">` for the paper/light polarity.

## 4. Wiring & Build Stamp

- **One file per component:** every `.js` file carries the `core.js` block between `// >>> monarch core` and `// <<< monarch core` markers so each file works standalone via `<script src="button.js"></script>`.
- Whenever `core.js` changes, run:
  ```sh
  node tools/build.mjs
  ```
- Verify parity with:
  ```sh
  node tools/build.mjs --check
  node tools/test.mjs
  ```
