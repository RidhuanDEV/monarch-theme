export type ComponentStatus = 'stable' | 'beta' | 'experimental' | 'planned';

export interface NavItem {
  readonly title: string;
  readonly href: string;
  readonly badge?: ComponentStatus;
  readonly keywords?: readonly string[];
}

export interface NavSection {
  readonly title: string;
  readonly items: readonly NavItem[];
}

export interface ComponentCatalogEntry {
  readonly slug: string;
  readonly name: string;
  readonly category:
    | 'Actions'
    | 'Forms'
    | 'Overlays'
    | 'Navigation'
    | 'Data Display'
    | 'Feedback'
    | 'Layout'
    | 'Typography'
    | 'Monarch Signature';
  readonly status: ComponentStatus;
  readonly description: string;
  readonly registryName?: string;
}

export const VERSION = '0.2.0';
export const GITHUB_REPO_URL = 'https://github.com/RidhuanDEV/monarch-theme';

export const SIDEBAR_NAV: readonly NavSection[] = [
  {
    title: 'Getting Started',
    items: [
      { title: 'Introduction', href: '/docs/introduction', keywords: ['overview', 'philosophy'] },
      {
        title: 'Installation',
        href: '/docs/installation',
        keywords: ['vite', 'nextjs', 'manual', 'vanilla'],
      },
      { title: 'CLI (monarch-ui)', href: '/docs/cli', keywords: ['init', 'add', 'diff', 'doctor'] },
      { title: 'Monorepo & Structure', href: '/docs/monorepo', keywords: ['pnpm', 'workspaces'] },
    ],
  },
  {
    title: 'Design System',
    items: [
      { title: 'Theming & Tokens', href: '/docs/theming', keywords: ['dark', 'light', 'css'] },
      {
        title: 'Theme Builder',
        href: '/themes',
        keywords: ['customize', 'colors', 'wcag', 'json'],
      },
      { title: 'Motion & Accessibility', href: '/docs/accessibility', keywords: ['wcag', 'a11y'] },
    ],
  },
  {
    title: 'Monarch Engine',
    items: [
      { title: 'VFX & Spring Engine', href: '/docs/engine', keywords: ['canvas', 'spring', 'fx'] },
      { title: 'Audio Engine (SFX)', href: '/docs/audio', keywords: ['webaudio', 'sound'] },
      {
        title: 'Effect Playground',
        href: '/engine/playground',
        keywords: ['brackets', 'ring', 'sparks', 'scan', 'shards'],
      },
    ],
  },
  {
    title: 'Components',
    items: [
      { title: 'Components Index', href: '/components', keywords: ['gallery', 'catalog'] },
      {
        title: 'Button',
        href: '/components/button',
        badge: 'stable',
        keywords: ['action', 'vfx', 'copy'],
      },
      {
        title: 'Input & FormField',
        href: '/components/input',
        badge: 'stable',
        keywords: ['form', 'password', 'search', 'textarea'],
      },
      {
        title: 'Checkbox & Switch',
        href: '/components/checkbox',
        badge: 'stable',
        keywords: ['radio', 'slider', 'toggle'],
      },
      {
        title: 'Select',
        href: '/components/select',
        badge: 'stable',
        keywords: ['dropdown', 'form'],
      },
      {
        title: 'Dialog',
        href: '/components/dialog',
        badge: 'stable',
        keywords: ['modal', 'alertdialog', 'focus-trap'],
      },
      {
        title: 'Popover',
        href: '/components/popover',
        badge: 'stable',
        keywords: ['overlay', 'top-layer'],
      },
      {
        title: 'Command & Drawer',
        href: '/components/command',
        badge: 'stable',
        keywords: ['palette', 'sheet', 'tooltip'],
      },
      {
        title: 'Tabs',
        href: '/components/tabs',
        badge: 'stable',
        keywords: ['navigation', 'panels'],
      },
      {
        title: 'Accordion',
        href: '/components/accordion',
        badge: 'stable',
        keywords: ['collapsible', 'disclosure'],
      },
      {
        title: 'Navigation',
        href: '/components/navigation',
        badge: 'stable',
        keywords: ['breadcrumb', 'pagination', 'stepper'],
      },
      {
        title: 'Feedback & Status',
        href: '/components/feedback',
        badge: 'stable',
        keywords: ['alert', 'badge', 'progress', 'skeleton', 'spinner'],
      },
      {
        title: 'Toast',
        href: '/components/toast',
        badge: 'stable',
        keywords: ['notification', 'snackbar'],
      },
      {
        title: 'Card & Avatar',
        href: '/components/card',
        badge: 'stable',
        keywords: ['kpi', 'stat', 'avatar'],
      },
      {
        title: 'DataTable',
        href: '/components/data-table',
        badge: 'stable',
        keywords: ['table', 'grid', 'csv', 'sort', 'virtual'],
      },
      {
        title: 'Charts & Data Viz',
        href: '/components/charts',
        badge: 'stable',
        keywords: ['line', 'bar', 'area', 'donut', 'sparkline', 'gauge'],
      },
      {
        title: 'Advanced Forms',
        href: '/components/advanced-forms',
        badge: 'stable',
        keywords: ['combobox', 'otp', 'datepicker', 'upload', 'dropdown'],
      },
      {
        title: 'Enterprise Suite',
        href: '/components/enterprise',
        badge: 'stable',
        keywords: ['kanban', 'rbac', 'terminal', 'chat', 'ai', 'timeline'],
      },
      {
        title: 'App Shell & TreeView',
        href: '/components/shell',
        badge: 'stable',
        keywords: ['appshell', 'sidebar', 'workspace', 'treeview', 'contextmenu', 'hovercard'],
      },
      {
        title: 'Diff, JSON & Cron Editors',
        href: '/components/editors',
        badge: 'stable',
        keywords: ['diff', 'json', 'env', 'keyvalue', 'cron', 'markdown'],
      },
      {
        title: 'Workflow, Gantt & Scheduler',
        href: '/components/workflow',
        badge: 'stable',
        keywords: ['workflow', 'dag', 'filter', 'gantt', 'scheduler', 'calendar'],
      },
      {
        title: 'System Panel & Layout',
        href: '/components/system-panel',
        badge: 'stable',
        keywords: ['hud', 'stack', 'grid', 'surface'],
      },
      {
        title: 'Typography',
        href: '/components/typography',
        badge: 'stable',
        keywords: ['text', 'heading', 'code', 'kbd'],
      },
    ],
  },
  {
    title: 'Blocks & Registry',
    items: [
      {
        title: 'UI Blocks & Templates',
        href: '/blocks',
        badge: 'stable',
        keywords: ['blocks', 'templates', 'dashboard', 'auth', 'rbac', 'devops', 'ai', 'pricing'],
      },
      {
        title: 'Registry Architecture',
        href: '/docs/registry',
        keywords: ['shadcn', 'json', 'namespace', '@monarch'],
      },
    ],
  },
  {
    title: 'Resources',
    items: [
      { title: 'Changelog', href: '/docs/changelog', keywords: ['releases', 'version'] },
      { title: 'Roadmap', href: '/docs/roadmap', keywords: ['planned', 'catalog'] },
      { title: 'Contributing', href: '/docs/contributing', keywords: ['pr', 'guidelines'] },
    ],
  },
] as const;

export const COMPONENT_CATALOG: readonly ComponentCatalogEntry[] = [
  {
    slug: 'button',
    name: 'Button',
    category: 'Actions',
    status: 'stable',
    registryName: 'button',
    description:
      '11 semantic variants including Monarch corner-bracket style, 6 sizes, icons, loading state, plus IconButton, ButtonGroup, and CopyButton.',
  },
  {
    slug: 'input',
    name: 'Input & FormField',
    category: 'Forms',
    status: 'stable',
    registryName: 'input',
    description:
      'Accessible Input, PasswordInput, SearchInput, Textarea, Label, and FormField with auto-wired ARIA descriptions, errors, addons, and clearable controls.',
  },
  {
    slug: 'checkbox',
    name: 'Checkbox, Switch, Radio & Slider',
    category: 'Forms',
    status: 'stable',
    registryName: 'checkbox',
    description:
      'Checkbox with indeterminate state, Switch, RadioGroup, and Slider form controls with native FormData integration.',
  },
  {
    slug: 'select',
    name: 'Select',
    category: 'Forms',
    status: 'stable',
    registryName: 'select',
    description:
      'Compound dropdown rendered in the Top Layer with full keyboard navigation, disabled items, invalid state, and native HTML FormData support.',
  },
  {
    slug: 'dialog',
    name: 'Dialog',
    category: 'Overlays',
    status: 'stable',
    registryName: 'dialog',
    description:
      'Accessible modal Dialog and AlertDialog built on native <dialog>.showModal() with size variants, focus trapping, Escape handling, and scroll lock.',
  },
  {
    slug: 'popover',
    name: 'Popover',
    category: 'Overlays',
    status: 'stable',
    registryName: 'popover',
    description:
      'Top-Layer Popover API floating surface with viewport collision positioning, Escape dismissal, and trigger focus restoration.',
  },
  {
    slug: 'command',
    name: 'Command, Drawer & Tooltip',
    category: 'Overlays',
    status: 'stable',
    registryName: 'command',
    description:
      'Searchable keyboard-driven Command palette, 4-edge Top-Layer Drawer/Sheet, and accessible hover/focus Tooltip.',
  },
  {
    slug: 'tabs',
    name: 'Tabs',
    category: 'Navigation',
    status: 'stable',
    registryName: 'tabs',
    description:
      'Horizontal and vertical accessible tab panels with roving Arrow/Home/End keyboard navigation and underline variants.',
  },
  {
    slug: 'navigation',
    name: 'Breadcrumb, Pagination & Stepper',
    category: 'Navigation',
    status: 'stable',
    registryName: 'navigation',
    description:
      'Semantic Breadcrumb trails, offset Pagination controls, and interactive horizontal/vertical workflow Stepper.',
  },
  {
    slug: 'feedback',
    name: 'Alert, Badge, Progress & States',
    category: 'Feedback',
    status: 'stable',
    registryName: 'feedback',
    description:
      'Semantic Alert banners, status Badges with dots, determinate/indeterminate Progress, Spinner, Skeleton, and EmptyState.',
  },
  {
    slug: 'toast',
    name: 'Toast',
    category: 'Feedback',
    status: 'stable',
    registryName: 'toast',
    description:
      'Queueable ToastProvider, Toaster, and useToast notification system with polite/assertive ARIA live regions.',
  },
  {
    slug: 'accordion',
    name: 'Accordion',
    category: 'Layout',
    status: 'stable',
    registryName: 'accordion',
    description:
      'Single- and multi-expand collapsible disclosure sections with ARIA region bindings.',
  },
  {
    slug: 'system-panel',
    name: 'System Panel & Layout',
    category: 'Monarch Signature',
    status: 'stable',
    registryName: 'system-panel',
    description:
      'Monarch HUD SystemPanel with corner brackets and hatch texture alongside Box, Container, Stack, Flex, Grid, Separator, Surface, and ScrollArea.',
  },
  {
    slug: 'typography',
    name: 'Typography',
    category: 'Typography',
    status: 'stable',
    registryName: 'typography',
    description:
      'Semantic Text, Heading, inline/block Code, Kbd shortcut badges, and Blockquote with truncation and tabular numerals.',
  },
  {
    slug: 'card',
    name: 'Card, StatCard & Avatar',
    category: 'Data Display',
    status: 'stable',
    registryName: 'card',
    description:
      'Composable Card containers, KPI StatCard with trend deltas, and Avatar/AvatarGroup with presence indicators.',
  },
  {
    slug: 'data-table',
    name: 'Table & Enterprise DataTable',
    category: 'Data Display',
    status: 'stable',
    registryName: 'data-table',
    description:
      'Typed generic DataTable with sorting, search, pagination, windowed virtualization, server-side mode, row selection, bulk actions, column visibility, density toggle, expandable rows, and safe CSV export.',
  },
  {
    slug: 'charts',
    name: 'Charts & Data Visualization',
    category: 'Data Display',
    status: 'stable',
    registryName: 'charts',
    description:
      'Token-integrated LineChart, AreaChart, BarChart, DonutChart, Sparkline, and GaugeChart with WCAG accessible data table toggle and CSV export.',
  },
  {
    slug: 'advanced-forms',
    name: 'Advanced Forms & Menus',
    category: 'Forms',
    status: 'stable',
    registryName: 'advanced-forms',
    description:
      'Searchable/creatable Combobox, TagInput, locale-aware NumberInput (Intl currency), OtpInput, DatePicker, validated FileUpload dropzone, and DropdownMenu.',
  },
  {
    slug: 'enterprise',
    name: 'Enterprise Admin, DevOps & AI Suite',
    category: 'Monarch Signature',
    status: 'stable',
    registryName: 'enterprise',
    description:
      'KanbanBoard (DnD + keyboard move), Timeline, RBAC PermissionMatrix, TerminalViewer log stream, and streaming AI ChatInterface with tool calls and token usage.',
  },
  {
    slug: 'shell',
    name: 'App Shell, Sidebar, TreeView & Menus',
    category: 'Navigation',
    status: 'stable',
    registryName: 'shell',
    description:
      'AppShell, CollapsibleSidebar, WorkspaceSwitcher, accessible TreeView/FileTree, right-click ContextMenu, and HoverCard.',
  },
  {
    slug: 'editors',
    name: 'Code Diff, JSON, Key-Value & Cron Editors',
    category: 'Data Display',
    status: 'stable',
    registryName: 'editors',
    description:
      'Unified/split DiffViewer, searchable JsonViewer, secret-masked KeyValueEditor, 5-field CronBuilder, and zero-XSS MarkdownRenderer.',
  },
  {
    slug: 'workflow',
    name: 'Workflow DAG, Filter Builder, Gantt & Scheduler',
    category: 'Monarch Signature',
    status: 'stable',
    registryName: 'workflow',
    description:
      'Interactive WorkflowCanvas (DAG), composable AND/OR FilterExpressionBuilder, GanttTimeline, and CalendarScheduler.',
  },
] as const;

export interface SearchEntry {
  readonly title: string;
  readonly section: string;
  readonly href: string;
  readonly description: string;
  readonly keywords: string;
}

export const SEARCH_INDEX: readonly SearchEntry[] = [
  ...SIDEBAR_NAV.flatMap((section) =>
    section.items.map((item) => ({
      title: item.title,
      section: section.title,
      href: item.href,
      description: `${section.title} — ${item.title}`,
      keywords: [item.title, section.title, ...(item.keywords ?? [])].join(' ').toLowerCase(),
    })),
  ),
  {
    title: 'npx monarch-ui init',
    section: 'CLI Command',
    href: '/docs/cli',
    description:
      'Detect project framework, install @monarch/core tokens & engine, write monarch.json.',
    keywords: 'cli init install setup monarch-ui',
  },
  {
    title: 'npx shadcn@latest add @monarch/data-table',
    section: 'CLI Command',
    href: '/components/data-table',
    description: 'Install Monarch Enterprise DataTable source directly via official shadcn CLI.',
    keywords: 'shadcn cli add data-table table registry install',
  },
];
