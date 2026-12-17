# Monarch Theme (`monarch-theme`)

An enterprise-grade React & Web Component design system in the **Monarch Futuristic System HUD** aesthetic — engineered for SaaS platforms, analytics dashboards, RBAC administration, DevOps telemetry, and AI workspaces.

- **Live Interactive Docs & Theme Builder:** https://mnrch-theme.cloud.run (Cloud Run: https://monarch-theme-zshwayzeva-ue.a.run.app)
- **Registry Compatibility:** 25 validated shadcn-compatible `@monarch/*` source-copy items + npm subpath exports
- **Accessibility Target:** WCAG 2.2 AA (automated `axe-core` + keyboard navigation + high-contrast + RTL + `prefers-reduced-motion`)
- **Zero Lock-in:** Install via npm packages (`@monarch/core`, `@monarch/react`), copy source via `shadcn` / `monarch-ui` CLI, or drop in the 36 standalone zero-dependency Vanilla Web Components.

---

## Monorepo Architecture

| Package / App | Description | Key Highlights |
| --- | --- | --- |
| [`packages/core`](./packages/core) (`@monarch/core`) | Framework-agnostic CSS tokens (`--mc-*`), custom scrollbars, versioned JSON theme engine (`v1`), WCAG 2.2 contrast utilities, spring physics, Canvas 2D VFX, and opt-in Web Audio SFX | Zero runtime deps, Dark/Light/High-Contrast/Compact/Spacious/RTL, prototype-pollution & CSS-injection hardened JSON parser |
| [`packages/react`](./packages/react) (`@monarch/react`) | Accessible React 18/19 component library, enterprise charts, virtualized DataTable, advanced forms, RBAC/DevOps/AI/Shell/Editors/Workflow modules, and 6 composable application blocks | 22 component modules + 6 UI blocks, independent tree-shakeable subpath exports (`./data-table`, `./charts`, `./forms`, `./enterprise`, `./blocks`, `./shell`, `./editors`, `./workflow`), `'use client'` preserved |
| [`packages/cli`](./packages/cli) (`monarch-ui`) | Zero-dependency CLI for initializing tokens and installing registry items | `init`, `add`, `list`, `diff`, `doctor` with safe non-destructive conflict handling |
| [`registry`](./registry) | Single-source-of-truth shadcn-compatible registry (`@monarch/*`) | 25 validated items (`2` foundation + `22` component modules + `1` UI blocks pack), DAG & zero-drift verified |
| [`apps/docs`](./apps/docs) (`@monarch/docs`) | Interactive documentation portal, live prop playgrounds, `/components` catalog, `/blocks` showcase, `/themes` Theme Builder, and `/engine/playground` | 100% custom Monarch controls & scrollbars, fine-grained Shiki JS highlighter (zero WASM) |
| Root `*.js` | 33 standalone Vanilla Web Components + 3 System HUD elements (`window.js`) | Shadow DOM + `ElementInternals` (`FormData` ready) + Top-Layer `popover="manual"`, 100% preserved & tested |

---

## Quick Start (React & Next.js / Vite)

### Option 1: Install Source via shadcn Registry

```bash
npx shadcn@latest add https://mnrch-theme.cloud.run/r/button.json
npx shadcn@latest add https://mnrch-theme.cloud.run/r/data-table.json
npx shadcn@latest add https://mnrch-theme.cloud.run/r/blocks.json
```

### Option 2: Install npm Packages with Tree-Shakeable Subpaths

```tsx
import '@monarch/core/tokens.css';
import '@monarch/react/styles.css';

import { MonarchProvider, Button } from '@monarch/react';
import { DataTable } from '@monarch/react/data-table';
import { ChartContainer, LineChart } from '@monarch/react/charts';
import { AnalyticsDashboardBlock } from '@monarch/react/blocks';

export function App() {
  return (
    <MonarchProvider defaultTheme="dark" density="comfortable" direction="ltr">
      <Button variant="monarch">Deploy Revision</Button>
    </MonarchProvider>
  );
}
```

---

## Verified Benchmarks & Quality Gates

Reproducible benchmark results ([`scripts/benchmark.ts`](./scripts/benchmark.ts), recorded in [`docs/audit/BENCHMARK-REPORT.md`](./docs/audit/BENCHMARK-REPORT.md)) on Node.js `v22.23.5` / Intel Xeon @ 2.30 GHz (median of 5 runs):

| Dataset Size | Virtual Window Slice (ms) | Rendered DOM Rows | Global Search Filter (ms) | Numeric Sort (ms) | Safe CSV Export (ms) |
| ---: | ---: | ---: | ---: | ---: | ---: |
| **1,000 rows** | `0.004` | `22` | `0.344` | `0.294` | `2.050` |
| **10,000 rows** | `0.001` | `22` | `1.770` | `3.269` | `20.948` |
| **100,000 rows** | `0.001` | `22` | `14.479` | `39.712` | `13.136` (first 10k) |

### Full Verification Commands

```bash
pnpm install
pnpm check                  # build + strict typecheck + eslint (--max-warnings 0) + prettier + 49 Vitest tests + 3 consumer fixtures + source-copy distribution proof
pnpm validate:registry      # verify all 22 registry items, DAG integrity, and synced /r/*.json files
pnpm wc:check && pnpm wc:test  # verify 33 legacy Web Components + 3 System HUD elements
pnpm exec tsx scripts/benchmark.ts  # run reproducible 1k/10k/100k DataTable benchmarks
```

---

## Standalone Vanilla Web Components (`<monarch-*>`)

Zero-dependency, framework-agnostic Vanilla Web Components in the **Solo Leveling System HUD** aesthetic — preserved alongside the React monorepo.

- **33 Core UI Controls:** `accordion`, `alert`, `button`, `calendar`, `card`, `checkbox`, `color`, `combobox`, `command`, `copy`, `counter`, `drawer`, `input`, `like`, `menu`, `modal`, `otp`, `pagination`, `progress`, `radio`, `rating`, `select`, `slider`, `sortable`, `spinner`, `stepper`, `tabs`, `tags`, `textarea`, `toast`, `toggle`, `tooltip`, `upload`
- **Monarch System HUD Pack (`window.js`):** `<monarch-window>`, `<monarch-change>`, `<monarch-backdrop>`
- **TypeScript Declarations:** [`types-monarch-theme.d.ts`](./types-monarch-theme.d.ts)

```html
<script src="./button.js"></script>
<script src="./window.js"></script>

<monarch-window heading="QUEST INFO" subtitle="Daily Preparation">
  <monarch-change message="Rank threshold reached." from="E-Rank" to="D-Rank"></monarch-change>
  <monarch-button variant="primary">Accept Quest</monarch-button>
</monarch-window>
```

---

## Documentation & Governance

- [Architecture Overview](./docs/ARCHITECTURE.md) & [Architecture Decision Records](./docs/adr/)
- [Component Coverage Matrix](./docs/COMPONENT-COVERAGE-MATRIX.md)
- [Migration Guide](./docs/MIGRATION-GUIDE.md) & [Changelog](./CHANGELOG.md)
- [Security Audit](./docs/SECURITY-AUDIT.md), [Accessibility Audit](./docs/audit/ACCESSIBILITY-AUDIT.md), [Performance & Benchmark Report](./docs/audit/BENCHMARK-REPORT.md)
- [Release Readiness Checklist](./docs/RELEASE-CHECKLIST.md)

## License

MIT — see [`LICENSE`](./LICENSE).
