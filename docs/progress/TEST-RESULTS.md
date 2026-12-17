# Test Execution & Verification Log

**Last Updated:** 2026-12-17T08:33:22Z

## Phase 4–5 Verification & Benchmark Run (2026-12-17)

| Check / Suite                        | Command                              | Result | Details                                                                                                                                                                  |
| ------------------------------------ | ------------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Build all packages + registry + docs | `pnpm build`                         | PASS   | Built `@monarch/core`, `@monarch/react`, `monarch-ui`, 21 registry items, `@monarch/docs` (`index` chunk `355.76 kB` / `110.20 kB` gzip, built in `1.33s`)               |
| TypeScript strict typecheck          | `pnpm typecheck`                     | PASS   | 0 errors across all 7 workspace projects + `scripts/tsconfig.json` (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`)                                            |
| ESLint (`--max-warnings 0`)          | `pnpm lint`                          | PASS   | 0 errors, 0 warnings (`strictTypeChecked`, zero `any`, zero `as` casts, React 19 hooks rules)                                                                            |
| Prettier formatting                  | `pnpm format:check`                  | PASS   | All matched files formatted                                                                                                                                              |
| `@monarch/core` Vitest               | `pnpm --filter @monarch/core test`   | PASS   | 5 files, 18 tests (incl. `theme-engine.test.ts` WCAG contrast, JSON schema, prototype-pollution & CSS-injection rejection)                                               |
| `@monarch/react` Vitest + axe        | `pnpm --filter @monarch/react test`  | PASS   | 3 files, 16 tests incl. `axe-core` WCAG 0 violations across Core, Virtualized DataTable, Charts + WCAG Table toggle, Advanced Forms (IDR/OTP/Combobox), Enterprise suite |
| `monarch-ui` CLI Vitest              | `pnpm --filter monarch-ui test`      | PASS   | 1 file, 4 tests                                                                                                                                                          |
| `@monarch/docs` Vitest               | `pnpm --filter @monarch/docs test`   | PASS   | 1 file, 7 tests (verified all 19 stable component routes + all doc guides render without 404 + Cmd+K search navigation)                                                  |
| Consumer Fixtures                    | `fixtures/*`                         | PASS   | `vanilla-consumer`, `vite-consumer`, `next-consumer` (`'use client'` boundary verified)                                                                                  |
| Source-Copy Distribution Proof       | `pnpm verify:distribution`           | PASS   | Strict `tsc` with zero `@monarch/*` workspace imports                                                                                                                    |
| Registry Drift & DAG Gate            | `pnpm validate:registry`             | PASS   | 21 registry items verified, zero drift, valid DAG, 23 synced `/r/*.json` & docs files                                                                                    |
| Legacy Web Components                | `pnpm wc:check && pnpm wc:test`      | PASS   | 33 core controls + 3 System HUD elements verified                                                                                                                        |
| Reproducible DataTable Benchmarks    | `pnpm exec tsx scripts/benchmark.ts` | PASS   | 1k / 10k / 100k rows measured on Node v22.23.5 (virtual window `<= 0.004 ms`, constant `22` rendered DOM rows; see `docs/audit/BENCHMARK-REPORT.md`)                     |
