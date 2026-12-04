import { useEffect, useState } from 'react';

export interface TocHeading {
  readonly id: string;
  readonly title: string;
}

export function TableOfContents(props: { readonly headings: readonly TocHeading[] }) {
  const { headings } = props;
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '');

  useEffect(() => {
    if (headings.length === 0 || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-80px 0px -70% 0px' },
    );

    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    }

    return () => {
      observer.disconnect();
    };
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-56 shrink-0 overflow-y-auto px-4 py-6 xl:block">
      <p className="mb-3 font-[var(--mc-font-display)] text-xs font-semibold tracking-widest text-[var(--mc-muted-foreground)] uppercase">
        On this page
      </p>
      <ul className="m-0 flex list-none flex-col gap-1.5 border-l border-[var(--mc-border)] p-0 pl-3 text-xs">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className={`block py-0.5 no-underline transition-colors ${
                activeId === h.id
                  ? 'font-semibold text-[var(--mc-primary)]'
                  : 'text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)]'
              }`}
            >
              {h.title}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
