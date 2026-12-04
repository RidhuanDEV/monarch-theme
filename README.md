# Monarch Theme (`monarch-theme`)

Zero-dependency, framework-agnostic Vanilla Web Components (`<monarch-*>`) in the **Solo Leveling System HUD** aesthetic — built as a 1:1 architectural counterpart to [`sakuga-vfx`](https://github.com/RidhuanDEV/sakuga-vfx).

Every component `.js` file is completely self-contained (with `core.js` stamped inline between `// >>> monarch core` markers), uses Shadow DOM + `ElementInternals` (`new FormData(form)` ready), renders overlays in the browser Top Layer (`popover="manual"`), supports full keyboard & screen-reader accessibility, adapts cleanly to Dark & Light modes via `--mc-*` tokens, and honours `prefers-reduced-motion`.

## Highlights

- **33 Core UI Controls** matching the full `sakuga-vfx` catalog:
  `accordion`, `alert`, `button`, `calendar`, `card`, `checkbox`, `color`, `combobox`, `command`, `copy`, `counter`, `drawer`, `input`, `like`, `menu`, `modal`, `otp`, `pagination`, `progress`, `radio`, `rating`, `select`, `slider`, `sortable`, `spinner`, `stepper`, `tabs`, `tags`, `textarea`, `toast`, `toggle`, `tooltip`, `upload`
- **Monarch System HUD Pack** (`window.js`):
  - `<monarch-window>` — Broken-edge `[ ! ]` System Notification window
  - `<monarch-change>` — `[Old Rank] -> chevrons -> [New Rank]` transition card with `.pulse()`
  - `<monarch-backdrop>` — Edge luminescence and diagonal HUD light streaks
- **Top-Layer Popovers:** `monarch-select`, `monarch-combobox`, `monarch-menu`, and `monarch-tooltip` render via `popover="manual"` so dropdowns never clip inside modals or scroll containers.
- **TypeScript Support:** Full JSX & `HTMLElementTagNameMap` declarations in [`types-monarch-theme.d.ts`](./types-monarch-theme.d.ts).

## Quick Start

Drop any control `<script>` tag into plain HTML, React, Vue, or Svelte:

```html
<script src="./button.js"></script>
<script src="./window.js"></script>

<monarch-window heading="QUEST INFO" subtitle="Daily Preparation">
  <monarch-change message="Rank threshold reached." from="E-Rank" to="D-Rank"></monarch-change>
  <monarch-button variant="primary">Accept Quest</monarch-button>
</monarch-window>
```

Toggle Light/Dark theme via `<html data-theme="light">` or override CSS variables:

```css
:root {
  --mc-acc: #5fd0ff;
  --mc-ok: #4dffa6;
}
```

Enable optional Web Audio synthesized HUD cues (off by default):

```js
window.MonarchFX.sound = true;
```

## Development & Verification

```sh
node tools/build.mjs          # Stamp core.js into every component file
node tools/build.mjs --check  # Verify all component files match core.js
node tools/test.mjs           # Run static security, API, and integrity checks
```

Open [`demo.html`](./demo.html) or [`starter.html`](./starter.html) in a browser to inspect every component interactively in Dark and Light modes.

## License

MIT — see [`LICENSE`](./LICENSE).
