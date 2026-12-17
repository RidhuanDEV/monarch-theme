# Changelog

All notable changes to **Monarch Theme** are documented in this file. This project follows Semantic Versioning.

## [0.2.0] — 2026-12-17

### Added
- **Design System Foundation (`@monarch/core`):**
  - Expanded semantic tokens (`--mc-chart-1..8`, `--mc-overlay`, `--mc-surface-elevated`, typography display/tracking scales, border widths, icon & density-scaled control heights).
  - Density modes (`compact`, `comfortable`, `spacious`), High-Contrast mode (`[data-mc-contrast="high"]` & `prefers-contrast: more`), RTL logical layout support, and custom Monarch-themed scrollbars (`@layer monarch.base`).
  - Versioned JSON Theme Engine (`v1`) with `serializeThemeConfig`, `parseThemeConfig` (rejecting prototype pollution, non-`--mc-*` keys, and CSS-injection payloads), `generateThemeCss`, `MONARCH_THEME_PRESETS`, and WCAG 2.2 contrast ratio helpers (`getContrastRatio`, `meetsWcagAA`, `meetsWcagAAA`).
- **React Provider, Hooks & Accessibility (`@monarch/react`):**
  - Upgraded `MonarchProvider` with `density`, `contrast`, `direction`, `defaultPreset`, `customTokens`, scoped nested providers, `exportThemeJson`, `importThemeJson`, and `resetTheme`.
  - Added 5 shared hooks (`useControllableState`, `useDisclosure`, `useDebouncedValue`, `useMediaQuery`, `useReducedMotion`) and `VisuallyHidden`.
- **Core, Advanced, Enterprise & UI Block Modules (19 new modules / 75+ primitives & templates):**
  - Layout & HUD (`Box`, `Container`, `Stack`, `HStack`, `VStack`, `Flex`, `Grid`, `Separator`, `Surface`, `SystemPanel`, `ScrollArea`).
  - Typography (`Text`, `Heading`, `Code`, `Kbd`, `Blockquote`).
  - Forms (`Label`, `FormField`, `Input`, `PasswordInput`, `SearchInput`, `Textarea`, `Checkbox` with `indeterminate`, `Switch`, `RadioGroup`, `Slider` with full custom Monarch track & thumb styling).
  - Navigation & Overlays (`Tabs`, `Accordion`, `Breadcrumb`, `Pagination`, `Stepper`, `Tooltip`, `Drawer`, `Command`).
  - Feedback & Data Display (`Alert`, `Badge`, `Progress`, `Spinner`, `Skeleton`, `EmptyState`, `ToastProvider`/`Toaster`/`useToast`, `Card`, `StatCard`, `Avatar`, `AvatarGroup`).
  - Enterprise DataTable (`Table`, `DataTable` with windowed virtualization `computeVirtualWindow`, `manualMode` server-side contract, row selection, bulk actions, column visibility, density toggle, expandable rows, and formula-injection-safe CSV export).
  - Charts (`@monarch/react/charts`: `ChartContainer` with WCAG table toggle & CSV export, `LineChart`, `AreaChart`, `BarChart`, `DonutChart`, `Sparkline`, `GaugeChart`).
  - Advanced Forms (`@monarch/react/forms`: `Combobox`, `TagInput`, locale-aware `NumberInput`, `OtpInput`, `DatePicker`, `FileUpload`, `DropdownMenu`).
  - Enterprise Suite (`@monarch/react/enterprise`: `KanbanBoard` with DnD + keyboard column selector, `Timeline`, `PermissionMatrix`, `TerminalViewer`, `ChatInterface`, `TokenUsageIndicator`).
  - Enterprise UI Blocks (`@monarch/react/blocks`: `AuthBlock`, `AnalyticsDashboardBlock`, `RbacConsoleBlock`, `DevOpsMonitorBlock`, `AiWorkspaceBlock`, `PricingSectionBlock` with `en-US` and `id-ID` examples).
  - App Shell & Tree Navigation (`@monarch/react/shell`: `AppShell`, `CollapsibleSidebar`, `WorkspaceSwitcher`, `TreeView`, `ContextMenu`, `HoverCard`).
  - DevOps & Developer Editors (`@monarch/react/editors`: unified/split `DiffViewer`, searchable `JsonViewer`, secret-masked `KeyValueEditor`, `CronBuilder`, zero-XSS `MarkdownRenderer`).
  - Workflow & Scheduling (`@monarch/react/workflow`: `WorkflowCanvas`/DAG, `FilterExpressionBuilder`, `GanttTimeline`, `CalendarScheduler`).
- **Documentation, Live Playgrounds, Registry & Benchmarks:**
  - Live interactive `LivePropPlayground` on `/components/:slug` built 100% with Monarch custom components, zero raw HTML `<select>`/`<textarea>`/`<input type="range">` controls across `apps/docs`, and custom Monarch scrollbars.
  - Interactive `/blocks` showcase, upgraded `/themes` Theme Builder with live WCAG 2.2 contrast validation & JSON v1 export, and 22 stable component pages.
  - **25** validated shadcn-compatible registry items in `registry/generated/` & `apps/docs/public/r/`.
  - Reproducible 1k / 10k / 100k row benchmark harness (`scripts/benchmark.ts`) and measured report (`docs/audit/BENCHMARK-REPORT.md`).
  - Architecture Decision Records (`docs/adr/`), Security Audit (`docs/SECURITY-AUDIT.md`), Migration Guide (`docs/MIGRATION-GUIDE.md`), and Release Checklist (`docs/RELEASE-CHECKLIST.md`).

### Changed
- Enhanced `Button` (11 semantic variants, 6 sizes, `fullWidth`, icons, `loadingText`, `IconButton`, `ButtonGroup`, `CopyButton`) and `Dialog` (`size`, `role="alertdialog"`, `closeOnEscape`, `var(--mc-overlay)` backdrop).
- Replaced `shiki/bundle/web` in `apps/docs` `CodeBlock` with fine-grained `shiki/core` + `shiki/engine/javascript` (5 grammars, 0 WASM), cutting `apps/docs/dist` from `5.9 MB` to `2.8 MB` (-52.5%) and eliminating all Vite `> 500 kB` chunk warnings.
- Added route-level `React.lazy` splitting in `apps/docs`, reducing initial JS entry from `559.27 kB` (`152.47 kB` gzip) to `356.72 kB` (`110.52 kB` gzip).

### Fixed
- Fixed `768px` tablet and `375px` mobile navbar layout overlap and `/components` filter input squishing.
- Added visible-on-focus skip-to-main-content link and `<footer>` landmark to `DocsLayout`.
- Fixed token and snippet drift in `DocGuidePage`, `component-examples.tsx`, and `ComponentDetailPage`.
- Added missing `"release": "changeset publish"` script to root `package.json`.
- Stacked `PermissionMatrix` and `Timeline` vertically in `EnterpriseSuiteShowcase` to prevent horizontal overflow on desktop viewports.

## [0.1.0] — Initial Monorepo & Vanilla Web Components
- Initial release of 33 standalone Vanilla Web Components + 3 System HUD elements (`window.js`).
- Initial monorepo scaffold with `@monarch/core`, `@monarch/react` (4 base primitives), `monarch-ui` CLI, and `@monarch/docs`.
