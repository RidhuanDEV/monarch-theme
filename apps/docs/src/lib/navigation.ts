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
    | 'Monarch Signature';
  readonly status: ComponentStatus;
  readonly description: string;
  readonly registryName?: string;
}

export const VERSION = '0.1.0';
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
      { title: 'Theme Playground', href: '/themes', keywords: ['customize', 'colors', 'export'] },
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
      { title: 'Button', href: '/components/button', badge: 'stable', keywords: ['action', 'vfx'] },
      {
        title: 'Select',
        href: '/components/select',
        badge: 'stable',
        keywords: ['dropdown', 'form'],
      },
      {
        title: 'Popover',
        href: '/components/popover',
        badge: 'stable',
        keywords: ['overlay', 'top-layer'],
      },
      {
        title: 'Dialog',
        href: '/components/dialog',
        badge: 'stable',
        keywords: ['modal', 'focus-trap'],
      },
    ],
  },
  {
    title: 'Registry',
    items: [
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
      '7 variants including corner-bracket Monarch style, 4 sizes, accessible loading spinner, and optional interaction VFX/SFX.',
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
    slug: 'popover',
    name: 'Popover',
    category: 'Overlays',
    status: 'stable',
    registryName: 'popover',
    description:
      'Top-Layer Popover API floating surface with viewport collision positioning, Escape dismissal, and trigger focus restoration.',
  },
  {
    slug: 'dialog',
    name: 'Dialog',
    category: 'Overlays',
    status: 'stable',
    registryName: 'dialog',
    description:
      'Accessible modal dialog built on native <dialog>.showModal() with Tab focus trapping, focus restoration, Escape handling, and scroll lock.',
  },
  {
    slug: 'input',
    name: 'Input',
    category: 'Forms',
    status: 'planned',
    description:
      'Single-line HUD text field with semantic error/focus states and form integration.',
  },
  {
    slug: 'checkbox',
    name: 'Checkbox',
    category: 'Forms',
    status: 'planned',
    description: 'Accessible checkbox with stroke-drawn check indicator and form association.',
  },
  {
    slug: 'tabs',
    name: 'Tabs',
    category: 'Navigation',
    status: 'planned',
    description: 'Spring-gliding HUD tab strip with roving keyboard tabindex.',
  },
  {
    slug: 'command',
    name: 'Command',
    category: 'Navigation',
    status: 'planned',
    description: 'Filterable Cmd+K command palette with instant keyboard navigation.',
  },
  {
    slug: 'toast',
    name: 'Toast',
    category: 'Feedback',
    status: 'planned',
    description: 'HUD status notification with countdown bar and polite ARIA live region.',
  },
  {
    slug: 'accordion',
    name: 'Accordion',
    category: 'Layout',
    status: 'planned',
    description: 'Tactile collapsible disclosure sections using CSS Grid height interpolation.',
  },
  {
    slug: 'system-panel',
    name: 'System Panel',
    category: 'Monarch Signature',
    status: 'planned',
    description: 'Broken-edge HUD notification container with corner brackets and scan pulse.',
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
    title: 'npx shadcn@latest add @monarch/button',
    section: 'CLI Command',
    href: '/components/button',
    description: 'Install Monarch Button source directly via official shadcn CLI namespace.',
    keywords: 'shadcn cli add button registry install',
  },
];
