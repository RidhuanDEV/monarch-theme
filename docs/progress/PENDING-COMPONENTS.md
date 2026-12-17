# Pending Components Queue

**Last Updated:** 2026-12-17 (`v0.2.0`)

All core, advanced, enterprise, shell, editors, workflow, and UI block modules planned for `v0.2.0` have shipped (25 registry items / 22 stable component modules + 6 UI blocks).

## Optional Post-`v0.2.0` Backlog (Future Releases)

- **Motion Primitives (`§5.20`):** Reduced-motion-safe `Fade`, `Slide`, `Scale`, `Collapse`, `ScrollProgress`, `SortableList`.
- **Optional External-Editor Adapters (`§5.4`):** Thin adapters for Monaco (`CodeEditor`) and Tiptap (`RichTextEditor`) kept strictly opt-in so core bundle size stays minimal.
- **Playwright Automated Visual Regression & CI Pipeline (Track 3):** Automated multi-viewport (`375px` / `768px` / `1440px`) Playwright E2E + screenshot regression workflow in GitHub Actions.
- **Public npm Registry Publish:** Publish `@monarch/core`, `@monarch/react`, and `monarch-ui` via Changesets (`pnpm release`) once npm org/token is configured.
