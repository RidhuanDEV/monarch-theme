# Monarch Theme — Component Coverage Matrix

**Last Updated:** 2026-12-17 (Post Phase 1–7 Verification & Benchmarks)  
**Legend:** `Production Ready` | `Requires Minor Enhancement` | `In Progress` | `Planned` | `Missing`

> Components are tracked as distinct composable primitives (sub-parts and trivial aliases are listed in parentheses rather than counted separately).

## Summary Counts (Verified Current State)

- **Existing `@monarch/react` components audited:** 4 (`Button`, `Dialog`, `Popover`, `Select`) + 1 `MonarchProvider`
- **Existing components enhanced:** 4 (`MonarchProvider` v2, `Button`, `Dialog`, `Popover` docs/alignment)
- **New component modules implemented:** 15 (`layout`/`SystemPanel`, `typography`, `input`/`FormField`, `checkbox`/`Switch`/`RadioGroup`/`Slider`, `tabs`, `accordion`, `feedback`, `toast`, `card`/`StatCard`/`Avatar`, `navigation`, `command`/`Drawer`/`Tooltip`, `data-table` with virtualization + `manualMode`, `charts`, `advanced-forms`, `enterprise`) + `VisuallyHidden` + 5 shared enterprise hooks
- **Total stable registry items (`@monarch`):** 21 (2 foundation + 19 UI component modules)
- **Components consolidated:** 5 (`SystemPanel`+`Surface`, `Separator`+`Divider`, `Dialog`+`AlertDialog`, `Drawer`+`Sheet`, `Badge`+`Tag`)
- **Components deprecated:** 0
- **Automated tests passing:** 45 Vitest tests (10 test files, incl. `axe-core` WCAG 2.2 checks) + 3 consumer fixture tests + 36 legacy Web Component checks
- **Legacy Web Components preserved:** 36 custom elements (`pnpm wc:test` passing)

---

## 1. Design System & Theme Engine

| Capability                                                                                                                  | Path                                                | Status           | Priority | Tests   | Docs     |
| --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ---------------- | -------- | ------- | -------- |
| Design Tokens (`--mc-*`, `--mc-chart-1..8`, `--mc-overlay`, density, high-contrast, RTL)                                    | `packages/core/src/monarch.css`                     | Production Ready | P0       | Passing | Complete |
| Theme Engine (`theme.ts`: versioned JSON `v1`, WCAG contrast, presets, injection sanitization)                              | `packages/core/src/theme.ts`                        | Production Ready | P0       | Passing | Complete |
| `MonarchProvider` & `useMonarch` (density, contrast, RTL, scoped nested providers, JSON import/export)                      | `packages/react/src/providers/monarch-provider.tsx` | Production Ready | P0       | Passing | Complete |
| Shared Enterprise Hooks (`useControllableState`, `useDisclosure`, `useDebouncedValue`, `useMediaQuery`, `useReducedMotion`) | `packages/react/src/hooks/use-monarch-hooks.ts`     | Production Ready | P0       | Passing | Complete |

## 2. Foundation & Layout (`§5.1`)

| Component (Composable Scope)                                                         | Path                                                | Status             | Priority | Tests        | Docs                         |
| ------------------------------------------------------------------------------------ | --------------------------------------------------- | ------------------ | -------- | ------------ | ---------------------------- |
| `Box`, `Flex`, `Stack` (`HStack`, `VStack`), `Grid`, `Container`, `Center`, `Spacer` | `packages/react/src/components/layout.tsx`          | Production Ready   | P1       | Vitest + axe | `/components/system-panel`   |
| `Separator` (`Divider`)                                                              | `packages/react/src/components/layout.tsx`          | Production Ready   | P1       | Vitest + axe | `/components/system-panel`   |
| `Surface` (`Panel`, `Paper`, `SystemPanel`)                                          | `packages/react/src/components/layout.tsx`          | Production Ready   | P1       | Vitest + axe | `/components/system-panel`   |
| `ScrollArea`                                                                         | `packages/react/src/components/layout.tsx`          | Production Ready   | P1       | Vitest + axe | `/components/system-panel`   |
| `VisuallyHidden`                                                                     | `packages/react/src/components/visually-hidden.tsx` | Production Ready   | P0       | Vitest + axe | Exported in `@monarch/react` |
| `AppShell`, `PageHeader`, `SplitPane`, `ResizablePanel`                              | `packages/react/src/components/`                    | Planned (Phase 8+) | P2       | Pending      | Pending                      |

## 3. Typography (`§5.2`)

| Component                                                                                                  | Path                                           | Status             | Priority | Tests        | Docs                     |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------ | -------- | ------------ | ------------------------ |
| `Text`, `Heading`, `Code`, `Kbd`, `Blockquote`                                                             | `packages/react/src/components/typography.tsx` | Production Ready   | P1       | Vitest + axe | `/components/typography` |
| `NumberDisplay`, `CurrencyDisplay`, `RelativeTime`, `FormattedDate`, `AnimatedCounter`, `MarkdownRenderer` | `packages/react/src/components/`               | Planned (Phase 8+) | P2–P3    | Pending      | Pending                  |

## 4. Buttons & Actions (`§5.3`)

| Component                                                                                       | Path                                       | Status             | Priority | Tests        | Docs                 |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------ | -------- | ------------ | -------------------- |
| `Button` (11 variants, 6 sizes, loading, `loadingText`, icons, `fullWidth`, VFX/SFX)            | `packages/react/src/components/button.tsx` | Production Ready   | P0       | Vitest + axe | `/components/button` |
| `IconButton`, `ButtonGroup`, `CopyButton`                                                       | `packages/react/src/components/button.tsx` | Production Ready   | P1       | Vitest + axe | `/components/button` |
| `ToggleButton`, `SegmentedControl`, `SplitButton`, `ConfirmationButton`, `FloatingActionButton` | `packages/react/src/components/`           | Planned (Phase 8+) | P2       | Pending      | Pending              |

## 5. Forms & Inputs (`§5.4`)

| Component                                                                                                                       | Path                                               | Status             | Priority | Tests        | Docs                         |
| ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------ | -------- | ------------ | ---------------------------- |
| `Select` (Top-Layer `listbox`, keyboard nav, typeahead, `FormData`, invalid state)                                              | `packages/react/src/components/select.tsx`         | Production Ready   | P0       | Vitest + axe | `/components/select`         |
| `Label`, `FormField` (label, description, error, required)                                                                      | `packages/react/src/components/input.tsx`          | Production Ready   | P1       | Vitest       | `/components/input`          |
| `Input` (+ `PasswordInput`, `SearchInput`, prefix/suffix addons, clearable)                                                     | `packages/react/src/components/input.tsx`          | Production Ready   | P1       | Vitest       | `/components/input`          |
| `Textarea`                                                                                                                      | `packages/react/src/components/input.tsx`          | Production Ready   | P1       | Vitest       | `/components/input`          |
| `Checkbox` (+ indeterminate), `Switch`, `RadioGroup` (`RadioGroupItem`), `Slider`                                               | `packages/react/src/components/checkbox.tsx`       | Production Ready   | P1       | Vitest       | `/components/checkbox`       |
| `Combobox` (single/multi/creatable), `TagInput`, `NumberInput` (`Intl` currency/locale), `OtpInput`, `DatePicker`, `FileUpload` | `packages/react/src/components/advanced-forms.tsx` | Production Ready   | P2       | Vitest + axe | `/components/advanced-forms` |
| `RichTextEditor`, `CodeEditor`, `JsonEditor`, `SignaturePad`, `CronInput`, `FormWizard`                                         | Optional subpath modules                           | Planned (Phase 8+) | P3       | Pending      | Pending                      |

## 6. Navigation (`§5.5`)

| Component                                                                 | Path                                               | Status             | Priority | Tests        | Docs                         |
| ------------------------------------------------------------------------- | -------------------------------------------------- | ------------------ | -------- | ------------ | ---------------------------- |
| `Tabs` (`TabsList`, `TabsTrigger`, `TabsContent`, horizontal & vertical)  | `packages/react/src/components/tabs.tsx`           | Production Ready   | P1       | Vitest       | `/components/tabs`           |
| `Breadcrumb`, `Pagination`, `Stepper`                                     | `packages/react/src/components/navigation.tsx`     | Production Ready   | P1       | Vitest + axe | `/components/navigation`     |
| `Command` (Command Palette & Search)                                      | `packages/react/src/components/overlays.tsx`       | Production Ready   | P1       | Vitest       | `/components/command`        |
| `DropdownMenu`                                                            | `packages/react/src/components/advanced-forms.tsx` | Production Ready   | P2       | Vitest + axe | `/components/advanced-forms` |
| `ContextMenu`, `Sidebar`, `Navbar`, `TreeNavigation`, `WorkspaceSwitcher` | `packages/react/src/components/`                   | Planned (Phase 8+) | P2       | Pending      | Pending                      |

## 7. Feedback & Status (`§5.6`)

| Component                                                                                   | Path                                         | Status             | Priority | Tests        | Docs                   |
| ------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------ | -------- | ------------ | ---------------------- |
| `Alert` (`Banner`), `Badge` (`Tag`/`Chip`), `Progress`, `Spinner`, `Skeleton`, `EmptyState` | `packages/react/src/components/feedback.tsx` | Production Ready   | P1       | Vitest + axe | `/components/feedback` |
| `Toast` (`ToastProvider`, `Toaster`, `useToast`, live announcements)                        | `packages/react/src/components/toast.tsx`    | Production Ready   | P1       | Vitest       | `/components/toast`    |
| `ErrorBoundary`, `NotificationCenter`, `StatusIndicator`                                    | `packages/react/src/components/`             | Planned (Phase 8+) | P2       | Pending      | Pending                |

## 8. Overlays (`§5.7`)

| Component                                                  | Path                                         | Status             | Priority | Tests        | Docs                  |
| ---------------------------------------------------------- | -------------------------------------------- | ------------------ | -------- | ------------ | --------------------- |
| `Dialog` (`AlertDialog`, sizes `sm..full`, `--mc-overlay`) | `packages/react/src/components/dialog.tsx`   | Production Ready   | P0       | Vitest + axe | `/components/dialog`  |
| `Popover` (Top-Layer, collision flip)                      | `packages/react/src/components/popover.tsx`  | Production Ready   | P0       | Vitest + axe | `/components/popover` |
| `Tooltip`, `Drawer` (`Sheet`, 4 sides)                     | `packages/react/src/components/overlays.tsx` | Production Ready   | P1       | Vitest       | `/components/command` |
| `HoverCard`, `Lightbox`, `TourOverlay`                     | `packages/react/src/components/`             | Planned (Phase 8+) | P2–P3    | Pending      | Pending               |

## 9. Data Display & Enterprise Tables (`§5.8–§5.9`)

| Component                                                                                                                | Path                                           | Status             | Priority | Tests          | Docs                     |
| ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- | ------------------ | -------- | -------------- | ------------------------ |
| `Card` (+ `StatCard`), `Avatar` (+ `AvatarGroup`, presence status)                                                       | `packages/react/src/components/card.tsx`       | Production Ready   | P1       | Vitest + axe   | `/components/card`       |
| `Accordion` (`Collapsible`)                                                                                              | `packages/react/src/components/accordion.tsx`  | Production Ready   | P1       | Vitest         | `/components/accordion`  |
| `Table` & `DataTable` (sort, search, pagination, selection, visibility, density, safe CSV, virtualization, `manualMode`) | `packages/react/src/components/data-table.tsx` | Production Ready   | P1–P2    | Vitest + Bench | `/components/data-table` |
| `Timeline`                                                                                                               | `packages/react/src/components/enterprise.tsx` | Production Ready   | P2       | Vitest + axe   | `/components/enterprise` |
| `TreeView`, `Calendar`, `JsonViewer`, `DiffViewer`                                                                       | `packages/react/src/components/`               | Planned (Phase 8+) | P2–P3    | Pending        | Pending                  |

## 10. Charts, Productivity, Admin, DevOps, Workflow, AI & Blocks (`§5.10–§5.20`)

| Domain Module                                   | Scope                                                                                                                     | Path                                               | Status             | Priority | Tests        | Docs                         |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------ | -------- | ------------ | ---------------------------- |
| Charts & Data Viz (`§5.10`)                     | `ChartContainer` (WCAG table toggle + CSV), `LineChart`, `AreaChart`, `BarChart`, `DonutChart`, `Sparkline`, `GaugeChart` | `packages/react/src/components/charts.tsx`         | Production Ready   | P2       | Vitest + axe | `/components/charts`         |
| Project Management (`§5.11`)                    | `KanbanBoard` (DnD + keyboard column move), `Timeline`                                                                    | `packages/react/src/components/enterprise.tsx`     | Production Ready   | P3       | Vitest + axe | `/components/enterprise`     |
| File & Media (`§5.12`)                          | `FileUpload` dropzone (size/type validation, preview list)                                                                | `packages/react/src/components/advanced-forms.tsx` | Production Ready   | P2       | Vitest + axe | `/components/advanced-forms` |
| Enterprise & Admin (`§5.13`)                    | `PermissionMatrix` (RBAC toggle grid)                                                                                     | `packages/react/src/components/enterprise.tsx`     | Production Ready   | P3       | Vitest + axe | `/components/enterprise`     |
| Developer & DevOps (`§5.14`)                    | `TerminalViewer` (level filter, copy, clear)                                                                              | `packages/react/src/components/enterprise.tsx`     | Production Ready   | P3       | Vitest + axe | `/components/enterprise`     |
| AI & Chat (`§5.16`)                             | `ChatInterface` (streaming, cancel, regenerate, tool call badges), `TokenUsageIndicator`                                  | `packages/react/src/components/enterprise.tsx`     | Production Ready   | P3       | Vitest + axe | `/components/enterprise`     |
| Data & Workflow (`§5.15`)                       | `SchemaBrowser`, `FilterExpressionBuilder`, `WorkflowCanvas`, `DagViewer`                                                 | Optional subpath modules                           | Planned (Phase 8+) | P3       | Pending      | Pending                      |
| Communication, Auth & Marketing (`§5.17–§5.19`) | `CommentThread`, `LoginForm`, `RegistrationForm`, `HeroSection`, `FeatureGrid`, `PricingTable`                            | Phase 8 UI Blocks                                  | Planned (Phase 8)  | P3–P4    | Pending      | Pending                      |
| Motion Primitives (`§5.20`)                     | `Fade`, `Slide`, `Scale`, `Collapse`, `ScrollProgress`, `SortableList`                                                    | Optional subpath modules                           | Planned (Phase 8+) | P3       | Pending      | Pending                      |
