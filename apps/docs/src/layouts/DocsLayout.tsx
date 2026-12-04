import type { ReactNode } from 'react';

import { TableOfContents, type TocHeading } from '@/components/docs/TableOfContents';
import { CommandPalette } from '@/components/navigation/CommandPalette';
import { Navbar } from '@/components/navigation/Navbar';
import { Sidebar } from '@/components/navigation/Sidebar';

export function DocsLayout(props: {
  readonly headings?: readonly TocHeading[];
  readonly hideSidebar?: boolean;
  readonly children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-[var(--mc-background)] text-[var(--mc-foreground)]">
      <Navbar />
      <CommandPalette />
      <div className="mx-auto flex max-w-[90rem]">
        {props.hideSidebar ? null : <Sidebar />}
        <main className="docs-prose min-w-0 flex-1 px-4 py-8 sm:px-8">{props.children}</main>
        {props.headings && props.headings.length > 0 ? (
          <TableOfContents headings={props.headings} />
        ) : null}
      </div>
    </div>
  );
}
