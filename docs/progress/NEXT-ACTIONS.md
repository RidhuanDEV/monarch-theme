# Next Actions

**Last Updated:** 2026-12-17

## Release Complete (Phases 0–10 Shipped on `main`)

1. **Final Live Deployment Verification (Executing Now):**
   - Deploy final Phase 8–10 build (`apps/docs`, `2.8 MB` optimized dist) to Cloud Run (`monarch-theme`, `https://mnrch-theme.cloud.run`) and verify `/blocks`, `/components`, `/components/enterprise`, `/components/charts`, and `/themes` in the live browser.
2. **Optional Post-v0.2.0 Backlog (Deferred Heavy / Specialized Subpaths):**
   - Optional lazily loaded editors & visualizers (`RichTextEditor`, `CodeEditor`, `WorkflowCanvas` / `DagViewer`, `GanttTimeline`, `CalendarScheduler`, `TreeView`) and npm publish via `pnpm release` (Changesets) when ready to publish public packages.
