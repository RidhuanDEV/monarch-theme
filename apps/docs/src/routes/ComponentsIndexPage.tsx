import { ArrowUpRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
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
  'Layout',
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
    default:
      return (
        <span className="font-mono text-xs text-[var(--mc-muted-foreground)]">
          Roadmap — Planned
        </span>
      );
  }
}

export function ComponentsIndexPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMPONENT_CATALOG.filter((item: ComponentCatalogEntry) => {
      const matchesCat = category === 'All' || item.category === category;
      const matchesQuery =
        q.length === 0 ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [category, query]);

  const stableCount = COMPONENT_CATALOG.filter((c) => c.status === 'stable').length;
  const plannedCount = COMPONENT_CATALOG.length - stableCount;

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
            {stableCount} stable components available via{' '}
            <code className="font-mono">@monarch/react</code> and static{' '}
            <code className="font-mono">/r/*.json</code> registry, plus {plannedCount} planned
            roadmap primitives.
          </p>
        </header>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative flex-1 sm:max-w-xs">
            <Search
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--mc-muted-foreground)]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
              }}
              placeholder="Filter components..."
              aria-label="Filter components"
              className="mc-focus-ring min-h-10 w-full rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] pr-3 pl-9 text-sm text-[var(--mc-foreground)] placeholder:text-[var(--mc-muted-foreground)]"
            />
          </label>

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
            {filtered.map((entry) => {
              const isStable = entry.status === 'stable';
              return (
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
                        <span
                          className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                            isStable
                              ? 'bg-[var(--mc-secondary)] text-[var(--mc-primary)]'
                              : 'border border-[var(--mc-border)] bg-[var(--mc-muted)] text-[var(--mc-muted-foreground)]'
                          }`}
                        >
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
                      {isStable ? (
                        <Link
                          to={`/components/${entry.slug}`}
                          className="mc-focus-ring inline-flex items-center gap-1 font-semibold text-[var(--mc-primary)] hover:underline"
                        >
                          <span>View docs</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </Link>
                      ) : (
                        <Link
                          to="/docs/roadmap"
                          className="mc-focus-ring text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)] hover:underline"
                        >
                          See roadmap
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </DocsLayout>
  );
}
