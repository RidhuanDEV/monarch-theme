import { Activity, Menu, Moon, Search, Sparkles, Sun, Volume2, VolumeX } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';

import { useMonarch } from '@monarch/react';
import { GITHUB_REPO_URL, VERSION } from '@/lib/navigation';
import { useDocsPreferences } from '@/providers/docs-preferences';

export function Navbar() {
  const {
    theme,
    resolvedTheme,
    setTheme,
    motion,
    setMotion,
    vfxEnabled,
    setVfxEnabled,
    sfxEnabled,
    setSfxEnabled,
  } = useMonarch();
  const { setSearchOpen, setMobileNavOpen } = useDocsPreferences();

  const cycleTheme = (): void => {
    const next = theme === 'dark' ? 'light' : theme === 'light' ? 'system' : 'dark';
    setTheme(next);
  };

  const cycleMotion = (): void => {
    const next = motion === 'system' ? 'reduced' : motion === 'reduced' ? 'off' : 'system';
    setMotion(next);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--mc-border)] bg-[color-mix(in_srgb,var(--mc-background)_88%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[90rem] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => {
              setMobileNavOpen(true);
            }}
            className="mc-focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] text-[var(--mc-foreground)] lg:hidden"
          >
            <Menu size={18} aria-hidden="true" />
          </button>

          <Link
            to="/"
            className="mc-focus-ring flex shrink-0 items-center gap-1.5 font-[var(--mc-font-display)] text-xs font-bold tracking-[0.08em] whitespace-nowrap text-[var(--mc-foreground)] uppercase no-underline sm:gap-2 sm:text-sm sm:tracking-[0.12em]"
          >
            <span
              aria-hidden="true"
              className="inline-block h-3.5 w-3.5 shrink-0 rotate-45 border-2 border-[var(--mc-primary)] bg-[color-mix(in_srgb,var(--mc-primary)_25%,transparent)]"
            />
            <span>Monarch UI</span>
          </Link>

          <span className="hidden shrink-0 rounded border border-[var(--mc-border)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--mc-muted-foreground)] sm:inline-block">
            v{VERSION}
          </span>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {[
              { to: '/docs/introduction', label: 'Docs' },
              { to: '/components', label: 'Components' },
              { to: '/blocks', label: 'Blocks' },
              { to: '/themes', label: 'Themes' },
              { to: '/engine/playground', label: 'Engine' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `mc-focus-ring whitespace-nowrap rounded-[var(--mc-radius-xs)] px-2.5 py-1.5 text-sm font-medium no-underline transition-colors ${
                    isActive
                      ? 'bg-[var(--mc-secondary)] text-[var(--mc-primary)]'
                      : 'text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSearchOpen(true);
            }}
            aria-label="Search documentation"
            className="mc-focus-ring inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-surface)] px-2.5 text-xs text-[var(--mc-muted-foreground)] hover:border-[var(--mc-primary)] hover:text-[var(--mc-foreground)]"
          >
            <Search size={14} aria-hidden="true" />
            <span className="hidden xl:inline">Search docs...</span>
            <kbd className="hidden rounded border border-[var(--mc-border)] px-1 font-mono text-[10px] xl:inline">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              setVfxEnabled(!vfxEnabled);
            }}
            aria-pressed={vfxEnabled}
            aria-label={`Toggle VFX (${vfxEnabled ? 'on' : 'off'})`}
            title={`VFX: ${vfxEnabled ? 'On' : 'Off'}`}
            className={`mc-focus-ring hidden h-9 w-9 items-center justify-center rounded-[var(--mc-radius-xs)] border transition-colors sm:inline-flex ${
              vfxEnabled
                ? 'border-[var(--mc-primary)] bg-[var(--mc-secondary)] text-[var(--mc-primary)]'
                : 'border-[var(--mc-border)] bg-[var(--mc-surface)] text-[var(--mc-muted-foreground)]'
            }`}
          >
            <Sparkles size={15} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              setSfxEnabled(!sfxEnabled);
            }}
            aria-pressed={sfxEnabled}
            aria-label={`Toggle SFX (${sfxEnabled ? 'on' : 'off'})`}
            title={`SFX: ${sfxEnabled ? 'On' : 'Off (opt-in)'}`}
            className={`mc-focus-ring hidden h-9 w-9 items-center justify-center rounded-[var(--mc-radius-xs)] border transition-colors sm:inline-flex ${
              sfxEnabled
                ? 'border-[var(--mc-primary)] bg-[var(--mc-secondary)] text-[var(--mc-primary)]'
                : 'border-[var(--mc-border)] bg-[var(--mc-surface)] text-[var(--mc-muted-foreground)]'
            }`}
          >
            {sfxEnabled ? (
              <Volume2 size={15} aria-hidden="true" />
            ) : (
              <VolumeX size={15} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={cycleMotion}
            aria-label={`Motion preference: ${motion}`}
            title={`Motion: ${motion}`}
            className="mc-focus-ring hidden h-9 items-center gap-1 rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-surface)] px-2 text-xs text-[var(--mc-muted-foreground)] hover:border-[var(--mc-primary)] hover:text-[var(--mc-foreground)] md:inline-flex"
          >
            <Activity size={14} aria-hidden="true" />
            <span className="font-mono text-[11px] uppercase">{motion}</span>
          </button>

          <button
            type="button"
            onClick={cycleTheme}
            aria-label={`Switch theme (current: ${theme})`}
            title={`Theme: ${theme} (${resolvedTheme})`}
            className="mc-focus-ring inline-flex h-9 items-center gap-1 rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-surface)] px-2 text-xs text-[var(--mc-foreground)] hover:border-[var(--mc-primary)]"
          >
            {resolvedTheme === 'dark' ? (
              <Moon size={15} aria-hidden="true" />
            ) : (
              <Sun size={15} aria-hidden="true" />
            )}
            <span className="hidden font-mono text-[11px] uppercase md:inline">{theme}</span>
          </button>

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Monarch Theme on GitHub"
            className="mc-focus-ring hidden h-9 w-9 items-center justify-center rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-surface)] text-[var(--mc-foreground)] hover:border-[var(--mc-primary)] sm:inline-flex"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.16-.02-2.11-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.03 11.03 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
          </a>
        </div>
      </div>
    </header>
  );
}
