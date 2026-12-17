# Monarch Theme — Reproducible Benchmark Report

**Recorded:** 2026-12-17T08:33:22Z  
**Command:** `pnpm exec tsx scripts/benchmark.ts`  
**Source:** [scripts/benchmark.ts](../../scripts/benchmark.ts)

## Environment & Hardware

| Property        | Measured Value                                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Runtime**     | Node.js `v22.23.5`                                                                                                  |
| **OS / Kernel** | `linux 6.18.65` (Ubuntu 24.04)                                                                                      |
| **CPU**         | `Intel(R) Xeon(R) CPU @ 2.30GHz` (4 logical cores)                                                                  |
| **Methodology** | Median of 5 runs per operation via `performance.now()` on deterministic synthetic enterprise datasets               |
| **Target Code** | Built `@monarch/react` `computeVirtualWindow` and `buildCsvString` (`packages/react/dist/components/data-table.js`) |

## Enterprise DataTable Dataset Benchmarks (1k / 10k / 100k Rows)

|     Dataset Size | Virtual Window Slice (ms) | Rendered DOM Rows | Global Search Filter (ms) | Numeric Sort (ms) |      Safe CSV Export (ms) |
| ---------------: | ------------------------: | ----------------: | ------------------------: | ----------------: | ------------------------: |
|   **1,000 rows** |                   `0.004` |              `22` |                   `0.344` |           `0.294` |                   `2.050` |
|  **10,000 rows** |                   `0.001` |              `22` |                   `1.770` |           `3.269` |                  `20.948` |
| **100,000 rows** |                   `0.001` |              `22` |                  `14.479` |          `39.712` | `13.136` (first 10k rows) |

## Key Findings

1. **O(1) Virtual Window Rendering (`computeVirtualWindow`):** Regardless of whether the dataset holds `1,000`, `10,000`, or `100,000` rows, the virtualized window slice resolves in `<= 0.004 ms` and bounds the rendered DOM row count to `22` rows (viewport `420px`, `rowHeight: 42`, `overscan: 6`).
2. **Server-Side Mode (`manualMode`):** For datasets beyond client memory budgets, `DataTable` supports `manualMode` with `totalRowCount`, `page`, `onPageChange`, `onSortChange`, and `onSearchChange`, ensuring the client never downloads the entire dataset.
3. **CSV Formula-Injection Sanitization (`buildCsvString`):** Escaping leading `=`, `+`, `-`, `@` spreadsheet formula prefixes adds minimal overhead (`2.05 ms` for 1k rows, `20.95 ms` for 10k rows).
4. **Bundle Optimization Progress (`@monarch/docs`):** Route-level `React.lazy` code splitting reduced the main docs entry chunk from `559.27 kB` (`152.47 kB` gzip, triggering Vite's 500 kB warning) down to `355.76 kB` (`110.20 kB` gzip, zero Vite chunk warnings on the app entry).
