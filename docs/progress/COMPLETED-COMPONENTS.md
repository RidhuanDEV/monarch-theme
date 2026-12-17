# Completed Components Log

**Last Updated:** 2026-12-17 (`v0.2.0`)

All entries below meet the Definition of Done: strict TypeScript implementation, exported public types, variants/states, accessibility (`axe-core` + keyboard), theme integration, Vitest tests, interactive documentation page, subpath export, and validated `/r/<name>.json` registry manifest.

## Foundation & Enhanced Existing Components (5)

| Component / Module                                     | Package          | Registry                    | Status                | Highlights                                                                                                          |
| ------------------------------------------------------ | ---------------- | --------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `MonarchProvider` & Shared Hooks                       | `@monarch/react` | `@monarch/monarch-provider` | Enhanced              | Density, high-contrast, RTL, presets, scoped nested providers, JSON import/export, 5 shared hooks, `VisuallyHidden` |
| `Button` (+ `IconButton`, `ButtonGroup`, `CopyButton`) | `@monarch/react` | `@monarch/button`           | Enhanced              | 11 semantic variants, 6 sizes, `fullWidth`, icons, `loadingText`, VFX/SFX                                           |
| `Dialog` (+ `AlertDialog` role)                        | `@monarch/react` | `@monarch/dialog`           | Enhanced              | Native `<dialog>.showModal()`, `size` (`sm..full`), `role="alertdialog"`, `closeOnEscape`, `--mc-overlay`           |
| `Popover`                                              | `@monarch/react` | `@monarch/popover`          | Enhanced (Docs fixed) | Top-Layer `popover="manual"`, collision flip, aligned docs defaults                                                 |
| `Select`                                               | `@monarch/react` | `@monarch/select`           | Verified & Maintained | Top-Layer `listbox`, keyboard nav, typeahead, `FormData`, invalid state                                             |

## Newly Implemented Core, Advanced, Enterprise, Shell, Editors, Workflow & Block Modules (19 Modules / 75+ Composable Primitives & Templates)

| Module               | Exported Primitives                                                                                                                                          | Registry                  | Tests          | Docs                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- | -------------- | ---------------------------- |
| `layout.tsx`         | `Box`, `Container`, `Stack`, `HStack`, `VStack`, `Flex`, `Grid`, `Separator`, `Surface`, `SystemPanel`, `ScrollArea`                                         | `@monarch/system-panel`   | Vitest + axe   | `/components/system-panel`   |
| `typography.tsx`     | `Text`, `Heading`, `Code`, `Kbd`, `Blockquote`                                                                                                               | `@monarch/typography`     | Vitest + axe   | `/components/typography`     |
| `input.tsx`          | `Label`, `FormField`, `Input`, `PasswordInput`, `SearchInput`, `Textarea`                                                                                    | `@monarch/input`          | Vitest         | `/components/input`          |
| `checkbox.tsx`       | `Checkbox` (incl. `indeterminate`), `Switch`, `RadioGroup`, `RadioGroupItem`, `Slider` (custom Monarch track/thumb)                                          | `@monarch/checkbox`       | Vitest         | `/components/checkbox`       |
| `tabs.tsx`           | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`                                                                                                             | `@monarch/tabs`           | Vitest         | `/components/tabs`           |
| `accordion.tsx`      | `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`                                                                                         | `@monarch/accordion`      | Vitest         | `/components/accordion`      |
| `feedback.tsx`       | `Alert`, `AlertTitle`, `AlertDescription`, `Badge`, `Progress`, `Spinner`, `Skeleton`, `EmptyState`                                                          | `@monarch/feedback`       | Vitest + axe   | `/components/feedback`       |
| `toast.tsx`          | `ToastProvider`, `Toaster`, `useToast`                                                                                                                       | `@monarch/toast`          | Vitest         | `/components/toast`          |
| `card.tsx`           | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`, `StatCard`, `Avatar`, `AvatarGroup`                                       | `@monarch/card`           | Vitest + axe   | `/components/card`           |
| `navigation.tsx`     | `Breadcrumb` (6 parts), `Pagination`, `Stepper`                                                                                                              | `@monarch/navigation`     | Vitest + axe   | `/components/navigation`     |
| `overlays.tsx`       | `Tooltip`, `Drawer` (7 parts), `Command` (7 parts)                                                                                                           | `@monarch/command`        | Vitest         | `/components/command`        |
| `data-table.tsx`     | `Table` (8 parts), `DataTable` (virtualization + `manualMode` server-side + safe CSV), `computeVirtualWindow`, `escapeCsvCell`, `buildCsvString`             | `@monarch/data-table`     | Vitest + Bench | `/components/data-table`     |
| `charts.tsx`         | `ChartContainer` (WCAG data table toggle + CSV export), `LineChart`, `AreaChart`, `BarChart`, `DonutChart`, `Sparkline`, `GaugeChart`                        | `@monarch/charts`         | Vitest + axe   | `/components/charts`         |
| `advanced-forms.tsx` | `Combobox` (single/multi/creatable), `TagInput`, `NumberInput` (`Intl` currency/locale), `OtpInput`, `DatePicker`, `FileUpload`, `DropdownMenu`              | `@monarch/advanced-forms` | Vitest + axe   | `/components/advanced-forms` |
| `enterprise.tsx`     | `KanbanBoard` (DnD + keyboard move), `Timeline`, `PermissionMatrix`, `TerminalViewer`, `ChatInterface`, `TokenUsageIndicator`                                | `@monarch/enterprise`     | Vitest + axe   | `/components/enterprise`     |
| `shell.tsx`          | `AppShell`, `CollapsibleSidebar`, `WorkspaceSwitcher`, `TreeView`, `ContextMenu`, `HoverCard`                                                                | `@monarch/shell`          | Vitest + axe   | `/components/shell`          |
| `editors.tsx`        | `DiffViewer`, `computeLineDiff`, `JsonViewer`, `KeyValueEditor`, `CronBuilder`, `describeCron`, zero-XSS `MarkdownRenderer`                                  | `@monarch/editors`        | Vitest + axe   | `/components/editors`        |
| `workflow.tsx`       | `WorkflowCanvas`, `FilterExpressionBuilder`, `GanttTimeline`, `CalendarScheduler`                                                                            | `@monarch/workflow`       | Vitest + axe   | `/components/workflow`       |
| `blocks.tsx`         | `AuthBlock`, `AnalyticsDashboardBlock`, `RbacConsoleBlock`, `DevOpsMonitorBlock`, `AiWorkspaceBlock`, `PricingSectionBlock` (EN/ID currency & billing cycle) | `@monarch/blocks`         | Vitest + axe   | `/blocks`                    |
