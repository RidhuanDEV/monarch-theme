# Monarch Theme — Component Inventory (Phase 0 Baseline)

**Audit Date:** 2026-12-17  
**Repository:** `RidhuanDEV/monarch-theme` (`v0.1.0`)  
**Development Server:** https://monarch-theme-zshwayzeva-ue.a.run.app/components (custom URL: https://mnrch-theme.cloud.run)

## 1. Executive Summary

| Ecosystem Layer                           | Path                                   |       Count | Status                                                                                                 |
| ----------------------------------------- | -------------------------------------- | ----------: | ------------------------------------------------------------------------------------------------------ |
| React UI Components (`@monarch/react`)    | `packages/react/src/components/*.tsx`  |           4 | Shipped (`Button`, `Dialog`, `Popover`, `Select`)                                                      |
| React Providers & Hooks                   | `packages/react/src/{providers,hooks}` |           2 | Shipped (`MonarchProvider`, `useMonarch` / `useMonarchOptional`)                                       |
| Framework-Agnostic Core (`@monarch/core`) | `packages/core/src/*.ts`               |   4 modules | Shipped (`theme`, `spring`, `monarch-fx`, `audio`) + 2 CSS files                                       |
| Registry Items (`@monarch`)               | `registry/metadata/items.json`         |           6 | 2 foundation items + 4 UI items                                                                        |
| Planned Docs Stubs                        | `apps/docs/src/lib/navigation.ts`      |           7 | Documented as `planned` (`input`, `checkbox`, `tabs`, `command`, `toast`, `accordion`, `system-panel`) |
| Legacy Standalone Web Components          | Root `*.js` (`core.js` + 34 files)     | 36 elements | Preserved via `pnpm wc:test` (33 controls + 3 HUD elements)                                            |

> **Counting Policy:** Aliases, sub-parts (`DialogHeader`, `SelectItem`), and trivial variants are not counted as separate top-level components.

## 2. Shipped `@monarch/react` Components

| Component | Category          | Implementation Path                         | Sub-Exports / Parts                                                                                                           | Current Capabilities                                                                                                                                                 | Registry Item      | Tests      | Docs                                 |
| --------- | ----------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ | ---------- | ------------------------------------ |
| `Button`  | Buttons & Actions | `packages/react/src/components/button.tsx`  | `Button`                                                                                                                      | 7 variants (`default`, `secondary`, `destructive`, `outline`, `ghost`, `link`, `monarch`), 4 sizes (`sm`, `md`, `lg`, `icon`), `loading`, `vfx`, `sfx`, `forwardRef` | `@monarch/button`  | Unit + axe | Complete                             |
| `Dialog`  | Overlays          | `packages/react/src/components/dialog.tsx`  | `Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose` | Native `<dialog>.showModal()`, controlled/uncontrolled, Tab focus trap, Escape/backdrop dismiss, scroll lock, focus restoration, `vfx`, `sfx`                        | `@monarch/dialog`  | Unit + axe | Complete (minor snippet label bug)   |
| `Popover` | Overlays          | `packages/react/src/components/popover.tsx` | `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverClose`                                                                 | Native Top-Layer `popover="manual"`, `side` (`bottom`/`top`), `align` (`start`/`center`/`end`), viewport flip, outside-click & Escape dismiss, focus restore         | `@monarch/popover` | Unit + axe | Complete (defaults mismatch in docs) |
| `Select`  | Forms & Inputs    | `packages/react/src/components/select.tsx`  | `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`, `SelectGroup`, `SelectLabel`, `SelectSeparator`      | `combobox` + Top-Layer `listbox`, controlled/uncontrolled, hidden `<input>` for `FormData`, `Arrow`/`Home`/`End`/typeahead keyboard nav, disabled skip, `invalid`    | `@monarch/select`  | Unit + axe | Complete (minor snippet label bug)   |

## 3. Core Engine & Provider Primitives

| Module                           | Category       | Implementation Path                                           | Capabilities                                                                                                                                             |
| -------------------------------- | -------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MonarchProvider` / `useMonarch` | Theme Engine   | `packages/react/src/providers/monarch-provider.tsx`           | Theme (`dark`/`light`/`system`), motion (`system`/`reduced`/`off`), VFX toggle/intensity, SFX toggle/volume, SSR-safe `useSyncExternalStore` persistence |
| `theme.ts` + `monarch.css`       | Design Tokens  | `packages/core/src/theme.ts`, `packages/core/src/monarch.css` | `@layer monarch.tokens`, primitive + 23 semantic + 9 signature `--mc-*` tokens, Dark/Light/System polarity, Tailwind v4 bridge (`monarch-tailwind.css`)  |
| `spring.ts`                      | Motion Physics | `packages/core/src/spring.ts`                                 | Deterministic symplectic Euler spring (`stiffness`, `damping`, `mass`, `restThreshold`)                                                                  |
| `monarch-fx.ts`                  | Canvas VFX     | `packages/core/src/monarch-fx.ts`                             | 8 primitives (`brackets`, `ring`, `sparks`, `scan`, `shards`, `ticks`, `notice`, `spring`), lazy canvas, 0 idle RAF, DPR cap, reduced-motion gating      |
| `audio.ts`                       | Web Audio SFX  | `packages/core/src/audio.ts`                                  | Default-OFF procedural synth, 8 cues (`click`, `hover`, `open`, `close`, `success`, `error`, `confirm`, `notification`), gain cap, rate limiting         |

## 4. Legacy Standalone Web Components (Reference Baseline)

Preserved at repository root (`pnpm wc:check` & `pnpm wc:test`) with 36 custom elements across 34 files:

- **Core controls (33):** `accordion`, `alert`, `button`, `calendar`, `card`, `checkbox`, `color`, `combobox`, `command`, `copy`, `counter`, `drawer`, `input`, `like`, `menu`, `modal`, `otp`, `pagination`, `progress`, `radio`, `rating`, `select`, `slider`, `sortable`, `spinner`, `stepper`, `tabs`, `tags`, `textarea`, `toast`, `toggle`, `tooltip`, `upload`.
- **System HUD (3 in `window.js`):** `<monarch-window>`, `<monarch-change>`, `<monarch-backdrop>`.

These provide visual & behavioral inspiration for React equivalents in `@monarch/react`, while keeping legacy Web Components untouched and passing.
