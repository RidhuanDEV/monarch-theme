# Monarch Theme — Migration Guide

This guide covers upgrading existing consumers from `v0.1.0` (initial 4-component React package or standalone Vanilla Web Components) to the enhanced Enterprise Design System release.

## 1. Backward Compatibility Summary

- **Zero Breaking API Removals:** Existing `Button`, `Dialog`, `Popover`, `Select`, `MonarchProvider`, and all 36 standalone Vanilla Web Components (`*.js`) preserve backward compatibility.
- **No Forced Stack Replacement:** Consumers using only `@monarch/core` or legacy `<monarch-*>` Web Components require no changes.

## 2. CSS Token Alignment (Deprecated / Drifted Token Names)

Earlier documentation snippets referenced non-canonical token names. Ensure your CSS overrides use the canonical `--mc-*` token names from `@monarch/core/tokens.css`:

| Non-Canonical / Drifted Name     | Canonical `--mc-*` Token                 |
| -------------------------------- | ---------------------------------------- |
| `--mc-glow-color`                | `--mc-glow`                              |
| `--mc-vfx-primary`               | `--mc-bracket-color` / `--mc-scan-color` |
| `--mc-duration-normal`           | `--mc-motion-duration`                   |
| Hardcoded `rgba(4, 8, 16, 0.72)` | `--mc-overlay`                           |

## 3. Adopting Tree-Shakeable Subpath Imports

Heavy modules ship behind dedicated subpath exports so core bundles stay small:

```tsx
// Core primitives
import { Button, Dialog, Input, MonarchProvider } from '@monarch/react';

// Heavy enterprise modules (loaded only when imported)
import { DataTable } from '@monarch/react/data-table';
import { ChartContainer, LineChart, DonutChart } from '@monarch/react/charts';
import { Combobox, NumberInput, OtpInput, FileUpload } from '@monarch/react/forms';
import {
  KanbanBoard,
  PermissionMatrix,
  TerminalViewer,
  ChatInterface,
} from '@monarch/react/enterprise';
import { AuthBlock, AnalyticsDashboardBlock, RbacConsoleBlock } from '@monarch/react/blocks';
```

## 4. Adopting Density, High-Contrast, RTL & JSON Themes

`MonarchProvider` accepts optional enterprise display settings and supports scoped nested providers:

```tsx
<MonarchProvider defaultTheme="dark" density="compact" contrast="normal" direction="ltr">
  <App />
</MonarchProvider>
```

To import untrusted or user-saved theme JSON safely, always validate via `parseThemeConfig` from `@monarch/core`:

```ts
import { parseThemeConfig } from '@monarch/core';

const result = parseThemeConfig(rawJsonString);
if (result.ok) {
  applyCustomTokens(document.documentElement, result.config.tokens);
}
```

## 5. Migrating DataTable to Virtualized or Server-Side Mode

- **Client Virtualization (10k–100k rows):** Pass `virtualized`, `rowHeight={42}`, and `viewportHeight={420}` to `<DataTable />`.
- **Server-Side Pagination / Sorting / Filtering:** Pass `manualMode`, `totalRowCount`, `page`, `onPageChange`, `onSortChange`, and `onSearchChange` so the client only renders the active page without downloading the entire dataset.
