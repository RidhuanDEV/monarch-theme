import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { TableOfContents, type TocHeading } from '@/components/docs/TableOfContents';
import { CommandPalette } from '@/components/navigation/CommandPalette';
import { Navbar } from '@/components/navigation/Navbar';
import { Sidebar } from '@/components/navigation/Sidebar';
import { GITHUB_REPO_URL, VERSION } from '@/lib/navigation';

export function DocsLayout(props: {
  readonly headings?: readonly TocHeading[];
  readonly hideSidebar?: boolean;
  readonly children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--mc-background)] text-[var(--mc-foreground)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-[var(--mc-radius-xs)] focus:bg-[var(--mc-primary)] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--mc-primary-foreground)]"
      >
        Skip to main content
      </a>
      <Navbar />
      <CommandPalette />
      <div className="mx-auto flex w-full max-w-[90rem] flex-1">
        {props.hideSidebar ? null : <Sidebar />}
        <main id="main-content" className="docs-prose min-w-0 flex-1 px-4 py-8 sm:px-8">
          {props.children}
        </main>
        {props.headings && props.headings.length > 0 ? (
          <TableOfContents headings={props.headings} />
        ) : null}
      </div>
      <footer className="border-t border-[var(--mc-border)] bg-[var(--mc-surface)]">
        <div className="mx-auto flex max-w-[90rem] flex-col gap-3 px-4 py-5 text-xs text-[var(--mc-muted-foreground)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-[var(--mc-font-display)] font-semibold tracking-wider uppercase text-[var(--mc-foreground)]">
              Monarch Theme UI
            </span>
            <span className="font-mono">v{VERSION}</span>
            <span>&middot;</span>
            <span>MIT License</span>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-4">
            <Link to="/components" className="hover:text-[var(--mc-primary)]">
              Components
            </Link>
            <Link to="/themes" className="hover:text-[var(--mc-primary)]">
              Theme Builder
            </Link>
            <a href="/r/registry.json" className="hover:text-[var(--mc-primary)]">
              Registry JSON
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--mc-primary)]"
            >
              GitHub
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
