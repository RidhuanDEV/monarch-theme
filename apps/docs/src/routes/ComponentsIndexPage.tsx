import { ArrowUpDown, ArrowUpRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Avatar,
  AvatarGroup,
  Badge,
  Button,
  Checkbox,
  Code,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Kbd,
  OtpInput,
  Pagination,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  SearchInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sparkline,
  StatCard,
  Switch,
  SystemPanel,
  Tabs,
  TabsList,
  TabsTrigger,
} from '@monarch/react';

import { DocsLayout } from '@/layouts/DocsLayout';
import { COMPONENT_CATALOG, type ComponentCatalogEntry } from '@/lib/navigation';

const CATEGORIES = [
  'All',
  'Actions',
  'Forms',
  'Overlays',
  'Navigation',
  'Feedback',
  'Data Display',
  'Layout',
  'Typography',
  'Monarch Signature',
] as const;

function renderMiniPreview(slug: string) {
  switch (slug) {
    case 'button':
      return (
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="monarch" size="sm">
            Monarch
          </Button>
          <Button variant="success" size="sm">
            Approve
          </Button>
          <Button variant="outline" size="sm">
            Outline
          </Button>
        </div>
      );
    case 'select':
      return (
        <div className="w-44">
          <Select defaultValue="s-rank">
            <SelectTrigger aria-label="Mini select preview">
              <SelectValue placeholder="Rank" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="s-rank">S-Rank</SelectItem>
              <SelectItem value="a-rank">A-Rank</SelectItem>
            </SelectContent>
          </Select>
        </div>
      );
    case 'popover':
      return (
        <Popover>
          <PopoverTrigger className="mc-btn mc-btn--outline mc-btn--sm">
            Open Popover
          </PopoverTrigger>
          <PopoverContent>
            <p className="text-xs text-[var(--mc-foreground)]">Top Layer surface active.</p>
          </PopoverContent>
        </Popover>
      );
    case 'dialog':
      return (
        <Dialog>
          <DialogTrigger className="mc-btn mc-btn--secondary mc-btn--sm">Open Dialog</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>System Preview</DialogTitle>
              <DialogDescription>Native HTML dialog focus trap active.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose className="mc-btn mc-btn--monarch mc-btn--sm">Close</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      );
    case 'input':
      return (
        <div className="w-full max-w-[220px]">
          <Input
            size="sm"
            aria-label="Mini input preview"
            placeholder="api.monarch.dev"
            clearable
          />
        </div>
      );
    case 'checkbox':
      return (
        <div className="flex flex-wrap items-center gap-4">
          <Checkbox label="Mixed" defaultChecked="indeterminate" />
          <Switch label="Live" defaultChecked size="sm" />
        </div>
      );
    case 'tabs':
      return (
        <Tabs defaultValue="a">
          <TabsList>
            <TabsTrigger value="a">Overview</TabsTrigger>
            <TabsTrigger value="b">Audit</TabsTrigger>
          </TabsList>
        </Tabs>
      );
    case 'accordion':
      return (
        <div className="w-full max-w-[230px]">
          <Accordion defaultValue={[]}>
            <AccordionItem value="item">
              <AccordionTrigger>Token Layers</AccordionTrigger>
              <AccordionContent>Scoped @layer tokens.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      );
    case 'feedback':
      return (
        <div className="flex w-full max-w-[220px] flex-col gap-2">
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="success" dot>
              Healthy
            </Badge>
            <Badge variant="warning">Warn</Badge>
          </div>
          <Progress value={72} size="sm" label="Sync" />
        </div>
      );
    case 'toast':
      return (
        <div className="flex items-center gap-2 rounded-[var(--mc-radius-xs)] border border-[var(--mc-success)] bg-[var(--mc-popover)] px-3 py-2 text-xs">
          <Badge variant="success" size="sm">
            Live
          </Badge>
          <span>Deployment synced</span>
        </div>
      );
    case 'system-panel':
      return (
        <SystemPanel title="HUD Node" padding="xs" className="w-full max-w-[220px]">
          <span className="font-mono text-[11px] text-[var(--mc-muted-foreground)]">
            us-east1 · 99.98%
          </span>
        </SystemPanel>
      );
    case 'typography':
      return (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Code>--mc-primary</Code>
          <Kbd keys={['Ctrl', 'K']} />
        </div>
      );
    case 'card':
      return (
        <div className="flex items-center gap-3">
          <StatCard label="Uptime" value="99.98%" delta="+0.1%" trend="up" className="py-2" />
          <AvatarGroup overflowCount={2}>
            <Avatar alt="Sung Jin-Woo" size="sm" status="online" />
            <Avatar alt="Cha Hae-In" size="sm" status="away" />
          </AvatarGroup>
        </div>
      );
    case 'navigation':
      return <Pagination page={2} totalPages={4} onPageChange={() => undefined} />;
    case 'command':
      return (
        <div className="flex items-center gap-2 rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-popover)] px-3 py-2 text-xs text-[var(--mc-muted-foreground)]">
          <Search size={13} aria-hidden="true" />
          <span>Run command...</span>
          <Kbd keys={['⌘', 'K']} />
        </div>
      );
    case 'data-table':
      return (
        <div className="w-full max-w-[240px] rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-surface)] text-[11px]">
          <div className="flex justify-between border-b border-[var(--mc-border)] bg-[var(--mc-muted)] px-2.5 py-1 font-mono text-[10px] uppercase">
            <span>Service</span>
            <span>Status</span>
          </div>
          <div className="flex items-center justify-between px-2.5 py-1.5">
            <span className="font-mono">monarch-docs</span>
            <Badge variant="success" size="sm" dot>
              OK
            </Badge>
          </div>
        </div>
      );
    case 'charts':
      return (
        <div className="flex items-center gap-3">
          <Sparkline values={[18, 24, 21, 32, 38, 44]} label="Trend preview" />
          <Badge variant="primary" size="sm">
            SVG + Table
          </Badge>
        </div>
      );
    case 'advanced-forms':
      return <OtpInput length={4} defaultValue="42" />;
    case 'enterprise':
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="primary" size="sm">
            Kanban
          </Badge>
          <Badge variant="success" size="sm">
            RBAC
          </Badge>
          <Badge variant="outline" size="sm">
            AI Chat
          </Badge>
        </div>
      );
    case 'shell':
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="primary" size="sm">
            AppShell
          </Badge>
          <Badge variant="outline" size="sm">
            TreeView
          </Badge>
          <Badge variant="outline" size="sm">
            ContextMenu
          </Badge>
        </div>
      );
    case 'editors':
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="success" size="sm">
            +12 Diff
          </Badge>
          <Badge variant="primary" size="sm">
            JSON
          </Badge>
          <Badge variant="outline" size="sm">
            Cron
          </Badge>
        </div>
      );
    case 'workflow':
      return (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="primary" size="sm">
            DAG Canvas
          </Badge>
          <Badge variant="info" size="sm">
            Gantt
          </Badge>
          <Badge variant="outline" size="sm">
            AND/OR
          </Badge>
        </div>
      );
    default:
      return (
        <span className="font-mono text-xs text-[var(--mc-muted-foreground)]">
          Monarch Primitive
        </span>
      );
  }
}

export function ComponentsIndexPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [sortAlpha, setSortAlpha] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = COMPONENT_CATALOG.filter((item: ComponentCatalogEntry) => {
      const matchesCat = category === 'All' || item.category === category;
      const matchesQuery =
        q.length === 0 ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
    if (!sortAlpha) return list;
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [category, query, sortAlpha]);

  const stableCount = COMPONENT_CATALOG.filter((c) => c.status === 'stable').length;

  return (
    <DocsLayout>
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <header className="flex flex-col gap-2 border-b border-[var(--mc-border)] pb-6">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--mc-primary)]">
            Component Catalog
          </p>
          <h1 className="font-[var(--mc-font-display)] text-3xl font-bold text-[var(--mc-foreground)]">
            Components
          </h1>
          <p className="text-sm text-[var(--mc-muted-foreground)]">
            {stableCount} stable component modules available via{' '}
            <code className="font-mono">@monarch/react</code> and static{' '}
            <code className="font-mono">/r/*.json</code> shadcn-compatible registry.
          </p>
        </header>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-sm">
              <SearchInput
                value={query}
                onValueChange={setQuery}
                placeholder="Filter components..."
                aria-label="Filter components"
                clearable
              />
            </div>

            <Button
              size="sm"
              variant="outline"
              aria-pressed={sortAlpha}
              leftIcon={<ArrowUpDown size={13} aria-hidden="true" />}
              onClick={() => {
                setSortAlpha((prev) => !prev);
              }}
            >
              {sortAlpha ? 'Sorted: A–Z' : 'Sort: Curated'}
            </Button>
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Filter by component category"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                onClick={() => {
                  setCategory(cat);
                }}
                className={`mc-focus-ring min-h-8 rounded-[var(--mc-radius-xs)] border px-2.5 text-xs font-medium transition-colors ${
                  category === cat
                    ? 'border-[var(--mc-primary)] bg-[var(--mc-secondary)] text-[var(--mc-primary)]'
                    : 'border-[var(--mc-border)] bg-[var(--mc-surface)] text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-[var(--mc-radius)] border border-dashed border-[var(--mc-border)] p-10 text-center text-sm text-[var(--mc-muted-foreground)]">
            No components match &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {filtered.map((entry) => (
              <article
                key={entry.slug}
                className="flex flex-col justify-between overflow-hidden rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)]"
              >
                <div className="flex min-h-[120px] items-center justify-center border-b border-[var(--mc-border)] bg-[var(--mc-background)]/70 p-4">
                  {renderMiniPreview(entry.slug)}
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-[var(--mc-foreground)]">
                        {entry.name}
                      </h2>
                      <span className="rounded bg-[var(--mc-secondary)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[var(--mc-primary)]">
                        {entry.status}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--mc-muted-foreground)]">
                      {entry.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="font-mono text-[var(--mc-muted-foreground)]">
                      {entry.category}
                    </span>
                    <Link
                      to={`/components/${entry.slug}`}
                      className="mc-focus-ring inline-flex items-center gap-1 font-semibold text-[var(--mc-primary)] hover:underline"
                    >
                      <span>View docs</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </DocsLayout>
  );
}
