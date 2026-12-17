# Next Actions

**Last Updated:** 2026-12-17 (`v0.2.0`)

## `v0.2.0` Release Execution (In Progress)

1. **Package Tarball Verification & GitHub Release:**
   - Verify `pnpm pack` tarballs for `@monarch/core`, `@monarch/react`, and `monarch-ui` (`v0.2.0`, zero `workspace:*` leaks).
   - Commit and push `v0.2.0` release prep to `main`, push annotated tag `v0.2.0`, and create GitHub Release `v0.2.0`.
2. **Final Live Deployment & E2E Registry Verification:**
   - Deploy `v0.2.0` docs & static `/r/*.json` registry to Cloud Run (`monarch-theme`, `https://mnrch-theme.cloud.run`).
   - Run live registry E2E install smoke test against `https://mnrch-theme.cloud.run/r/*.json`.
   - Run live browser verification across `/components`, `/components/button` (`LivePropPlayground`), `/components/shell`, `/components/editors`, `/components/workflow`, `/blocks`, and `/themes` (verifying custom scrollbars and zero raw HTML form controls).

## Optional Future Tracks (Post-`v0.2.0`)

- **Track 3 (Playwright E2E + Visual Regression CI):** Automated multi-viewport Playwright checks in GitHub Actions.
- **Public npm Publishing:** Publish tarballs via Changesets (`pnpm release`) when npm credentials are configured.
