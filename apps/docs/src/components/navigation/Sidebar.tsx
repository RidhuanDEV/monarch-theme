import { X } from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { SIDEBAR_NAV } from '@/lib/navigation';
import { useDocsPreferences } from '@/providers/docs-preferences';

function SidebarLinks(props: { readonly onNavigate?: () => void }) {
  return (
    <nav aria-label="Documentation sections" className="flex flex-col gap-5 py-4">
      {SIDEBAR_NAV.map((section) => (
        <div key={section.title} className="flex flex-col gap-1">
          <h3 className="px-2.5 font-[var(--mc-font-display)] text-xs font-semibold tracking-[0.08em] text-[var(--mc-muted-foreground)] uppercase">
            {section.title}
          </h3>
          <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
            {section.items.map((item) => (
              <li key={item.href}>
                <NavLink
                  to={item.href}
                  end={item.href === '/components'}
                  onClick={props.onNavigate}
                  className={({ isActive }) =>
                    `mc-focus-ring flex min-h-9 items-center justify-between gap-2 rounded-[var(--mc-radius-xs)] px-2.5 text-sm no-underline transition-colors ${
                      isActive
                        ? 'border-l-2 border-[var(--mc-primary)] bg-[var(--mc-secondary)] font-semibold text-[var(--mc-primary)]'
                        : 'text-[var(--mc-muted-foreground)] hover:bg-[var(--mc-surface-hover)] hover:text-[var(--mc-foreground)]'
                    }`
                  }
                >
                  <span>{item.title}</span>
                  {item.badge ? (
                    <span className="rounded border border-[var(--mc-border)] px-1.5 py-0.5 font-mono text-[10px] uppercase">
                      {item.badge}
                    </span>
                  ) : null}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function Sidebar() {
  const { mobileNavOpen, setMobileNavOpen } = useDocsPreferences();

  return (
    <>
      <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r border-[var(--mc-border)] px-3 lg:block">
        <SidebarLinks />
      </aside>

      {mobileNavOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile documentation navigation"
        >
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => {
              setMobileNavOpen(false);
            }}
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-[var(--mc-border)] bg-[var(--mc-background)] px-3">
            <div className="flex h-14 items-center justify-between border-b border-[var(--mc-border)] px-2">
              <span className="font-[var(--mc-font-display)] text-sm font-bold tracking-widest uppercase">
                Navigation
              </span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => {
                  setMobileNavOpen(false);
                }}
                className="mc-focus-ring inline-flex h-9 w-9 items-center justify-center rounded border border-[var(--mc-border)] text-[var(--mc-foreground)]"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SidebarLinks
                onNavigate={() => {
                  setMobileNavOpen(false);
                }}
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
