import { Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { SEARCH_INDEX } from '@/lib/navigation';
import { useDocsPreferences } from '@/providers/docs-preferences';

export function CommandPalette() {
  const { searchOpen, setSearchOpen } = useDocsPreferences();
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCH_INDEX.slice(0, 10);
    return SEARCH_INDEX.filter(
      (entry) =>
        entry.title.toLowerCase().includes(q) ||
        entry.section.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.keywords.includes(q),
    );
  }, [query]);

  useEffect(() => {
    if (searchOpen) {
      if (document.activeElement instanceof HTMLElement) {
        previousFocusRef.current = document.activeElement;
      }
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
      return;
    }
    const prev = previousFocusRef.current;
    previousFocusRef.current = null;
    if (prev && prev.isConnected) {
      prev.focus();
    }
  }, [searchOpen]);

  if (!searchOpen) return null;

  const safeIdx = results.length > 0 ? Math.min(activeIdx, results.length - 1) : 0;

  const close = (): void => {
    setSearchOpen(false);
    setQuery('');
    setActiveIdx(0);
  };

  const selectEntry = (href: string): void => {
    close();
    void navigate(href);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Search Monarch documentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="mc-hud-panel w-full max-w-lg overflow-hidden">
        <div className="flex items-center gap-2.5 border-b border-[var(--mc-border)] px-3.5 py-2.5">
          <Search size={16} aria-hidden="true" className="shrink-0 text-[var(--mc-primary)]" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                close();
              } else if (e.key === 'ArrowDown' && results.length > 0) {
                e.preventDefault();
                setActiveIdx((prev) => (prev + 1) % results.length);
              } else if (e.key === 'ArrowUp' && results.length > 0) {
                e.preventDefault();
                setActiveIdx((prev) => (prev - 1 + results.length) % results.length);
              } else if (e.key === 'Enter') {
                const chosen = results[safeIdx];
                if (chosen) {
                  e.preventDefault();
                  selectEntry(chosen.href);
                }
              }
            }}
            placeholder="Search docs, components, CLI commands..."
            aria-label="Search documentation"
            className="w-full appearance-none border-0 bg-transparent text-sm text-[var(--mc-foreground)] outline-none placeholder:text-[var(--mc-muted-foreground)] [&::-webkit-search-cancel-button]:hidden"
          />
          <button
            type="button"
            onClick={close}
            className="rounded border border-[var(--mc-border)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--mc-muted-foreground)]"
          >
            ESC
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2" role="listbox" aria-label="Search results">
          {results.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--mc-muted-foreground)]">
              No documentation matches &ldquo;{query}&rdquo;.
            </p>
          ) : (
            results.map((entry, idx) => (
              <button
                key={`${entry.href}-${entry.title}`}
                type="button"
                role="option"
                aria-selected={idx === safeIdx}
                onMouseEnter={() => {
                  setActiveIdx(idx);
                }}
                onClick={() => {
                  selectEntry(entry.href);
                }}
                className={`flex w-full flex-col gap-0.5 rounded-[var(--mc-radius-xs)] px-3 py-2 text-left transition-colors ${
                  idx === safeIdx
                    ? 'bg-[var(--mc-secondary)] text-[var(--mc-primary)]'
                    : 'text-[var(--mc-foreground)] hover:bg-[var(--mc-surface-hover)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-sm font-semibold">
                  <span>{entry.title}</span>
                  <span className="font-mono text-[10px] text-[var(--mc-muted-foreground)] uppercase">
                    {entry.section}
                  </span>
                </div>
                <span className="text-xs text-[var(--mc-muted-foreground)]">
                  {entry.description}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
