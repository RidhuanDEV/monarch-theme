# Monarch Theme — Accessibility Audit (Phase 0 Baseline)

**Audit Date:** 2026-12-17  
**Target Standard:** WCAG 2.2 AA  
**Methods Used:** Static code review (`packages/react`, `apps/docs`), Vitest + `axe-core@4.14.1` automated tests, and live browser inspection on https://monarch-theme-zshwayzeva-ue.a.run.app.

> Automated checks (`axe-core`) catch structural issues but do not replace manual keyboard, screen reader, and zoom verification.

## 1. Current Accessibility Strengths

- Native HTML `<dialog>.showModal()` with explicit `Tab`/`Shift+Tab` focus trap, `aria-modal="true"`, `aria-labelledby`/`aria-describedby` wiring, Escape dismissal, scroll locking, and focus restoration.
- `Select` implements `role="combobox"` + `role="listbox"` + `role="option"` with `ArrowUp`/`ArrowDown`/`Home`/`End`/`Escape`/single-char typeahead and disabled option skipping.
- `Button` sets `type="button"` by default, exposes `aria-busy` when loading, and uses high-visibility `.mc-focus-ring:focus-visible`.
- Canvas VFX overlays carry `aria-hidden="true"` and `pointer-events: none`; reduced-motion CSS and runtime policies (`prefers-reduced-motion: reduce`, `motion="reduced" | "off"`) gate visual effects cleanly.
- Existing `axe-core` suite in `packages/react/tests/components.test.tsx` passes with 0 violations for `Button`, `Popover`, `Select`, and `Dialog`.

## 2. Discovered Accessibility Gaps & Issues

| ID      | Severity | Location                                       | Finding                                                                                                                                                                                         | Remediation                                                                                                                                                      |
| ------- | -------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A11Y-01 | Medium   | `apps/docs/src/layouts/DocsLayout.tsx`         | Missing skip-to-content link before sticky header navigation controls                                                                                                                           | Add visually-hidden-until-focused `Skip to main content` link targeting `#main-content`                                                                          |
| A11Y-02 | Low      | `apps/docs/src/layouts/DocsLayout.tsx`         | No `<footer>` landmark on pages                                                                                                                                                                 | Add semantic `<footer>` landmark with accessible links and version info                                                                                          |
| A11Y-03 | Medium   | `packages/react/src/components/dialog.tsx`     | Closed `<dialog>` renders `<DialogTitle>` (`<h2>`) in the DOM while closed, producing hidden headings for DOM crawlers/AT tools when closed; lacks `AlertDialog` (`role="alertdialog"`) support | Support `role="dialog"                                                                                                                                           | "alertdialog"`, ensure closed dialog is `inert`/hidden cleanly, and expose `aria-live` status helpers |
| A11Y-04 | Medium   | `packages/core/src/monarch.css`                | No dedicated High-Contrast palette (`prefers-contrast: more` / `[data-mc-contrast="high"]`)                                                                                                     | Add high-contrast semantic token overrides with ≥7:1 primary text contrast and thicker borders                                                                   |
| A11Y-05 | Medium   | `apps/docs/src/components/layout/Navbar.tsx`   | At `768px` and `375px`, overlapping header controls create ambiguous hit targets (WCAG 2.5.8 Target Size / 1.4.10 Reflow)                                                                       | Fix responsive breakpoint visibility (`lg:` for desktop nav, clean compact mobile header with ≥36px–44px touch targets)                                          |
| A11Y-06 | Medium   | `packages/react` (missing primitives)          | No `VisuallyHidden` primitive, no shared `aria-live` region for toasts/status, no `FormField` auto-wiring `htmlFor`/`aria-describedby`/`aria-errormessage`                                      | Implement `VisuallyHidden`, `FormField`, `Alert`, `Toast` (`role="status"` / `role="alert"`), and roving-tabindex primitives (`Tabs`, `RadioGroup`, `Accordion`) |
| A11Y-07 | Low      | `apps/docs/src/routes/ThemePlaygroundPage.tsx` | No WCAG contrast ratio feedback when users customize foreground/background colors                                                                                                               | Add real-time WCAG AA / AAA contrast ratio badges powered by `@monarch/core` `getContrastRatio()`                                                                |

## 3. Ongoing Accessibility Verification Checklist

Every new or enhanced component must verify:

1. Semantic HTML element selection (native `<button>`, `<input>`, `<dialog>`, `<table>`, `<nav>` first).
2. Keyboard operability (`Tab`, `Enter`, `Space`, `Escape`, `Arrow` keys, `Home`/`End` where applicable).
3. Visible `:focus-visible` indicator with ≥3:1 non-text contrast.
4. `axe-core` automated check in Vitest + manual keyboard verification in browser.
5. RTL layout mirroring (`dir="rtl"`) and `prefers-reduced-motion: reduce` compliance.
