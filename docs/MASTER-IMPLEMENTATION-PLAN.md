# Monarch Theme — Master Implementation Plan

**Created:** 2026-12-17  
**Target:** Transform Monarch Theme into an independent, enterprise-grade React UI component ecosystem & design system while preserving its Futuristic System Interface aesthetic, zero-dependency `@monarch/core` engine, strict TypeScript contract, and shadcn-compatible registry.

---

## Architecture Principles & ADRs

1. **Single Source of Truth:** Canonical components live in `packages/core` and `packages/react`; registry payloads (`registry/generated/*`, `apps/docs/public/r/*`) and docs metadata are generated deterministically via `pnpm build:registry`.
2. **Zero Unsafe TypeScript:** Strict TS (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`), zero `any`, zero type assertions (`as` disallowed by ESLint), `--max-warnings 0`.
3. **Composable Primitives Over Redundant Wrappers:** Avoid inflating component counts with trivial aliases; build deep, composable primitives (`Surface`, `Dialog`, `Drawer`, `Badge`, `DataTable`) that satisfy enterprise requirements cleanly.
4. **Independent Subpath Exports:** Heavy enterprise modules (`DataTable`, `Charts`, `Editors`, `Workflow`) are exported on dedicated subpaths and lazily loaded where appropriate so core consumers pay zero bundle tax.
5. **Security & Accessibility by Default:** WCAG 2.2 AA target, native HTML semantics first, zero `eval()`, strict JSON/URL/CSV sanitization, `prefers-reduced-motion` and RTL support.
6. **Non-Destructive Legacy Preservation:** Root standalone `<monarch-*>` Web Components remain untouched and verified via `pnpm wc:check` & `pnpm wc:test`.

---

## Phased Execution Roadmap

### Phase 0 — Discovery & Audit `[COMPLETED]`

- [x] Live development server audit across routes, Dark/Light themes, 1440/768/375px viewports
- [x] Full repository architecture, dependency, bundle, and test baseline audit
- [x] Baseline `pnpm check`, `pnpm validate:registry`, `pnpm wc:test` verification
- [x] Create `docs/audit/*`, `docs/MASTER-IMPLEMENTATION-PLAN.md`, `docs/COMPONENT-COVERAGE-MATRIX.md`, `docs/progress/*`

### Phase 1 — Design System Foundation `[NEXT — IN PROGRESS]`

- [ ] **1.1 Token Architecture (`packages/core/src/monarch.css` & `monarch-tailwind.css`)**
  - Primitive, semantic, component, chart (`--mc-chart-1..8`), overlay (`--mc-overlay`), surface elevated (`--mc-surface-elevated`), typography tracking/display scale, border widths, icon sizes, control heights, z-index, density (`compact | comfortable | spacious`), high-contrast (`[data-mc-contrast="high"]` & `prefers-contrast: more`), and RTL-safe utilities.
  - Replace hardcoded `rgba(4, 8, 16, 0.72)` in `packages/react/src/styles/components.css` with `var(--mc-overlay)`.
- [ ] **1.2 Theme Engine (`packages/core/src/theme.ts`)**
  - `MonarchDensity`, `MonarchContrast`, `MonarchDirection`, `MonarchThemePresetId`, `MonarchThemeConfig` (versioned schema `v1`).
  - Safe JSON `serializeThemeConfig()` / `parseThemeConfig()` (prototype-pollution & CSS-injection safe), `generateThemeCss()`, `applyDensity()`, `applyContrast()`, `applyDirection()`.
  - Built-in WCAG 2.2 contrast utility (`getContrastRatio()`, `meetsWcagAA()`, `meetsWcagAAA()`).
  - Built-in presets (`monarch-dark`, `monarch-light`, `abyss`, `emerald`, `high-contrast`).
- [ ] **1.3 Enhanced `MonarchProvider` & Shared Hooks (`packages/react`)**
  - Support `density`, `contrast`, `dir`, `preset`, `customTokens`, `scoped` (nested provider container!), `exportThemeJson`, `importThemeJson`, `resetTheme`.
  - Shared hooks: `useControllableState`, `useDisclosure`, `useDebouncedValue`, `useMediaQuery`, `useReducedMotion`.
  - Accessibility & layout foundation: `VisuallyHidden`, `Portal`.

### Phase 2 — Existing Component Enhancement & Defect Remediation

- [ ] **2.1 Enhance `Button` & Action Primitives:** Add semantic variants (`success`, `warning`, `info`, `subtle`), sizes (`xs`, `xl`), `fullWidth`, `leftIcon`, `rightIcon`, `loadingText`, plus `IconButton`, `ButtonGroup`, `CopyButton`.
- [ ] **2.2 Enhance `Dialog`, `Popover`, `Select`:**
  - `Dialog`: `size` (`sm | md | lg | xl | full`), `role` (`dialog | alertdialog`), clean closed DOM semantics.
  - `Popover`: RTL-aware alignment and consistent defaults.
  - `Select`: `size` (`sm | md | lg`), `clearable`, `loading`, `emptyMessage`.
- [ ] **2.3 Fix All Phase 0 Audit Defects:**
  - Add `"release": "changeset publish"` to root `package.json`.
  - Fix `apps/docs` responsive header overlaps at `768px` and `375px`, `/components` filter input collapse at `768px`, add skip-to-content link and `<footer>` landmark.
  - Fix all token & API drift across `ThemePlaygroundPage`, `DocGuidePage`, and `component-examples.tsx` (and fix mislabeled `custom-tokens.css` TSX snippets).

### Phase 3 — Core Component Expansion (Batches 3A–3D)

- [ ] **Batch 3A — Layout & Typography:** `Box`, `Container`, `Stack` (`HStack`, `VStack`), `Flex`, `Grid`, `Separator`, `Surface` (`SystemPanel`), `ScrollArea`, `Text`, `Heading`, `Code`, `Kbd`.
- [ ] **Batch 3B — Core Forms:** `Label`, `FormField`, `Input` (`PasswordInput`, `SearchInput`), `Textarea`, `Checkbox`, `Switch`, `RadioGroup`, `Slider`.
- [ ] **Batch 3C — Navigation & Feedback:** `Tabs`, `Accordion`, `Breadcrumb`, `Pagination`, `Alert`, `Badge`, `Progress`, `Spinner`, `Skeleton`, `EmptyState`, `Toast` (`Toaster` + `useToast`).
- [ ] **Batch 3D — Data Display & Overlays:** `Card` (`StatCard`), `Avatar` (`AvatarGroup`), `Tooltip`, `Drawer`, `Command` (Command Palette), `Table` (semantic table primitives).

### Phase 4 — Advanced Enterprise Component Expansion

- [ ] **Batch 4A — Enterprise Data Table (`DataTable`):** Client & server-side pagination, multi-column sort, global & column filtering, row selection & bulk toolbar, column visibility, density toggle, sticky headers, expandable rows, CSV export (formula-injection safe), accessible keyboard navigation, benchmarks (1k / 10k / 100k virtualized rows).
- [ ] **Batch 4B — Charts & Data Visualization:** Shared `ChartContainer` + `LineChart`, `AreaChart`, `BarChart`, `DonutChart`, `Sparkline`, `GaugeChart` with theme tokens, interactive tooltip, legend, and accessible data table fallback.
- [ ] **Batch 4C — Advanced Forms & Editors:** `Combobox` (searchable/multi/async/creatable), `TagInput`, `NumberInput`/`CurrencyInput`, `OtpInput`, `DatePicker`/`DateRangePicker`, `FileUpload` dropzone with validation & progress, `FormWizard`.

### Phase 5 — Domain & Enterprise Modules

- [ ] **Batch 5A — Project Management & Admin:** `KanbanBoard`, `Timeline`, `PermissionMatrix`, `AuditLogTable`, `SettingsPanel`, `SecretInput` / `ApiKeyDisplay`, `PricingTable`.
- [ ] **Batch 5B — DevOps, Data Engineering & AI Chat:** `TerminalViewer`, `LogStream`, `DiffViewer`, `KeyValueEditor`, `PipelineView`, `ChatContainer`, `ChatMessage`, `StreamingText`, `ToolCallDisplay`, `TokenUsageIndicator`, `WorkflowCanvas` (typed adapter contracts).
- [ ] **Batch 5C — Auth, Communication & Motion:** `LoginForm`, `RegistrationForm`, `OtpVerificationForm`, `CommentThread`, `HeroSection`, `Motion` primitives (`Fade`, `Slide`, `Scale`, `Collapse`, `ScrollProgress`).

### Phase 6 — Documentation Platform & Interactive Theme Builder

- [ ] Route-level code splitting & targeted Shiki bundle optimization (resolve >500 KB Vite chunk warning).
- [ ] Upgrade `/components` catalog (status filter, alphabetical sort, favorites, dependency badges, interactive cards).
- [ ] Upgrade `/components/:slug` interactive live playgrounds for every shipped component + accurate API/accessibility/token references.
- [ ] Upgrade `/themes` into a full **Theme Builder** (WCAG AA/AAA contrast checks, density/contrast/RTL controls, JSON import/export, CSS export, live dashboard preview).

### Phase 7 — Registry, CLI & Distribution

- [ ] Register all new core & enterprise components in `registry/metadata/items.json`.
- [ ] Sync subpath exports in `packages/react/package.json` and update `scripts/verify-distribution.ts`.
- [ ] Enhance `monarch-ui` CLI with component group installs and theme config generation.

### Phase 8 — UI Blocks & Application Templates

- [ ] Reusable blocks: Auth, Enterprise Dashboard, Analytics, User & Role Management, Settings, Billing, AI Chat, DevOps Monitoring, Error Pages.

### Phase 9 — Quality Hardening & Benchmarks

- [ ] Comprehensive Vitest unit, component, integration, and `axe-core` tests.
- [ ] Live responsive & visual regression verification across 320px–1920px viewports in Dark/Light/High-Contrast/RTL modes.
- [ ] Reproducible benchmark suite (`benchmarks/`) with hardware/dataset methodology.
- [ ] Security review report (XSS, prototype pollution, URL/CSV sanitization, CSP).

### Phase 10 — Release Readiness

- [ ] Full `pnpm check`, `pnpm validate:registry`, `pnpm wc:check`, `pnpm wc:test`.
- [ ] Finalize `README.md`, `CHANGELOG.md`, migration guide, release checklist, and final counts report.
- [ ] Require explicit user approval before any production deployment.
