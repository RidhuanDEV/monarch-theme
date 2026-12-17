# Next Actions

**Last Updated:** 2026-12-17T08:33:22Z

## Continuation Queue (Resuming From Valid Checkpoint)

1. **Cloud Run Staging/Live Redeploy & Browser Verification (In Progress — Approved):**
   - Deploy verified Phase 4–5 `apps/docs` build to Cloud Run (`monarch-theme`, `https://mnrch-theme.cloud.run`).
   - Run browser verification across `/components` (19 stable cards), `/components/charts`, `/components/advanced-forms`, `/components/enterprise`, and `/themes` with zero console errors.
2. **Phase 8 — UI Blocks & Application Templates:**
   - Build realistic composable templates (SaaS Dashboard, RBAC Admin Console, AI Workspace, DevOps Incident Monitor, Auth Flows) using Monarch primitives and typed integration contracts.
3. **Phase 9 — Quality Hardening & Bundle Optimization:**
   - Subset Shiki grammars in `apps/docs/src/components/shared/CodeBlock.tsx` (`tsx`, `ts`, `css`, `bash`, `json`, `html`) to remove unused grammar chunks (`cpp`, `php`, `blade`) from `apps/docs/dist`.
   - Add Playwright E2E + visual regression checks (Light/Dark, Mobile/Tablet/Desktop).
4. **Phase 10 — Release Readiness:**
   - Update root `README.md`, finalize `CHANGELOG.md`, add Architecture Decision Records (`docs/adr/`), migration guide, and release checklist.
