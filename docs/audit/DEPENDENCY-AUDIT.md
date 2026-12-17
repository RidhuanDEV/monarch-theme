# Monarch Theme — Dependency, License & Security Audit (Phase 0 Baseline)

**Audit Date:** 2026-12-17  
**Package Manager:** `pnpm@12.26.0` (lockfile supply-chain verification active: `✓ Lockfile passes supply-chain policies`)

## 1. Runtime Dependency Inventory

| Package                 | Dependency           | Version                | License | Purpose & Assessment                                                                                            |
| ----------------------- | -------------------- | ---------------------- | ------- | --------------------------------------------------------------------------------------------------------------- |
| `@monarch/core`         | _(none)_             | —                      | MIT     | **Zero runtime dependencies.** Optimal for framework-agnostic portability and tree-shaking.                     |
| `@monarch/react`        | `@monarch/core`      | `workspace:*`          | MIT     | Internal workspace dependency (rewritten cleanly during registry source-copy build).                            |
| `@monarch/react`        | `lucide-react`       | `1.87.0`               | ISC     | Crisp vector icons (`X`, `Check`, `ChevronDown`, etc.). Permissive license, tree-shakeable ESM.                 |
| `@monarch/react` (peer) | `react`, `react-dom` | `^18.3.0 \|\| ^19.0.0` | MIT     | Supports both React 18 and React 19.                                                                            |
| `monarch-ui` (CLI)      | _(none)_             | —                      | MIT     | **Zero runtime dependencies.** Minimal supply-chain surface.                                                    |
| `@monarch/docs`         | `react`, `react-dom` | `19.3.1`               | MIT     | Documentation SPA runtime.                                                                                      |
| `@monarch/docs`         | `react-router-dom`   | `7.18.7`               | MIT     | Client-side routing.                                                                                            |
| `@monarch/docs`         | `lucide-react`       | `1.87.0`               | ISC     | Documentation UI icons.                                                                                         |
| `@monarch/docs`         | `shiki`              | `4.6.0`                | MIT     | Lazy-loaded syntax highlighting (currently loads full web bundle; candidate for fine-grained language loading). |

## 2. Dev & Build Tooling Inventory

| Dependency                              | Version              | License            | Scope                                                                            |
| --------------------------------------- | -------------------- | ------------------ | -------------------------------------------------------------------------------- |
| `typescript`                            | `5.9.3`              | Apache-2.0         | Strict TS compilation (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`) |
| `vite` / `@vitejs/plugin-react`         | `8.4.1` / `6.3.1`    | MIT                | Docs bundler                                                                     |
| `tailwindcss` / `@tailwindcss/vite`     | `4.3.5`              | MIT                | Docs styling (not required by `@monarch/core` or `@monarch/react`)               |
| `vitest` / `happy-dom`                  | `5.1.2` / `21.0.4`   | MIT                | Test runner & DOM environment                                                    |
| `@testing-library/react` / `user-event` | `16.3.3` / `14.6.14` | MIT                | React component tests                                                            |
| `axe-core`                              | `4.14.1`             | MPL-2.0 (dev-only) | Automated WCAG accessibility testing                                             |
| `eslint` / `typescript-eslint`          | `10.16.0` / `8.74.0` | MIT                | Strict type-checked linting (`--max-warnings 0`, zero `any`, zero `as` casts)    |
| `prettier`                              | `3.10.2`             | MIT                | Code & Markdown formatting                                                       |
| `@changesets/cli`                       | `3.1.0`              | MIT                | Versioning & changelog automation                                                |

## 3. Security Posture Review

- **Zero dynamic code execution:** No `eval()`, `new Function()`, or untrusted script injection across `packages/*`, `apps/docs`, or legacy root Web Components (enforced by `tools/test.mjs`).
- **Safe CLI filesystem handling:** `packages/cli/src/utils/safe-fs.ts` enforces path-traversal rejection, null-byte blocking, symlink escape prevention, and rollback on partial install failure.
- **Registry safety:** `scripts/validate-registry.ts` enforces schema validation, cycle detection, and zero leaked machine paths or secrets.
- **CI/CD Finding (Action Needed):** `.github/workflows/release.yml` calls `pnpm release`, which is not yet defined in root `package.json`. Add `"release": "changeset publish"` to root `package.json`.
- **Untrusted Input Guardrails for Upcoming Phases:**
  - Theme JSON import (`parseThemeConfig`) MUST validate strictly via runtime guards, reject prototype-pollution keys (`__proto__`, `constructor`, `prototype`), and whitelist allowed CSS custom property names and safe value formats (blocking `url(...)`, `expression(...)`, `;`, `{`, `}`).
  - Future Markdown / HTML / formula / CSV export utilities MUST sanitize URLs (allow `https:`, `http:`, `mailto:`, relative paths; block `javascript:`/`data:`) and neutralize CSV formula injection (`=`, `+`, `-`, `@`).
