import { ArrowRight, Code2, Layers, Palette, Sliders, Sparkles, Terminal, Zap } from 'lucide-react';
import { useRef, useState } from 'react';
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
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  useMonarch,
} from '@monarch/react';

import { CodeBlock } from '@/components/shared/CodeBlock';
import { DocsLayout } from '@/layouts/DocsLayout';
import { VERSION } from '@/lib/navigation';

export function HomePage() {
  const monarch = useMonarch();
  const [selectedClass, setSelectedClass] = useState('shadow-monarch');
  const stageRef = useRef<HTMLDivElement | null>(null);

  const triggerStageEffect = (kind: 'brackets' | 'ring' | 'sparks' | 'scan'): void => {
    const target = stageRef.current;
    if (!target) return;
    monarch.playVfx(kind, { target });
    if (monarch.sfxEnabled) {
      monarch.playSfx('confirm');
    }
  };

  return (
    <DocsLayout hideSidebar>
      <div className="mx-auto flex max-w-6xl flex-col gap-14 pb-16">
        {/* Hero */}
        <section className="grid items-center gap-8 pt-4 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="flex min-w-0 flex-col gap-5">
            <div className="inline-flex w-fit max-w-full items-center gap-2 rounded-full border border-[var(--mc-primary)]/40 bg-[var(--mc-secondary)] px-3 py-1 text-xs font-semibold text-[var(--mc-primary)]">
              <Sparkles size={13} className="shrink-0" aria-hidden="true" />
              <span className="truncate sm:whitespace-normal">
                Monarch Theme v{VERSION} — React + TypeScript + Top Layer + Canvas FX
              </span>
            </div>

            <h1 className="font-[var(--mc-font-display)] text-4xl font-bold tracking-tight text-[var(--mc-foreground)] sm:text-5xl">
              Own the source. Keep the precision.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[var(--mc-muted-foreground)]">
              A production-ready React + TypeScript design system, shadcn-compatible source
              registry, CLI, and SSR-safe Canvas 2D VFX engine built for dark and light interfaces
              that stay crisp under pressure.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/docs/introduction"
                className="mc-focus-ring inline-flex min-h-11 items-center gap-2 rounded-[var(--mc-radius)] bg-[var(--mc-primary)] px-5 text-sm font-semibold text-[var(--mc-primary-foreground)] transition-opacity hover:opacity-95"
              >
                <span>Get Started</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link
                to="/components"
                className="mc-focus-ring inline-flex min-h-11 items-center gap-2 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] px-5 text-sm font-semibold text-[var(--mc-foreground)] transition-colors hover:border-[var(--mc-primary)]"
              >
                <span>Browse Components</span>
              </Link>
              <Link
                to="/themes"
                className="mc-focus-ring inline-flex min-h-11 items-center gap-2 rounded-[var(--mc-radius)] px-3 text-sm font-medium text-[var(--mc-muted-foreground)] hover:text-[var(--mc-foreground)]"
              >
                <Palette size={15} aria-hidden="true" />
                <span>Theme Playground</span>
              </Link>
            </div>

            <div className="max-w-xl pt-1">
              <CodeBlock
                language="bash"
                filename="Quick install via shadcn CLI or Monarch CLI"
                code={`npx shadcn@latest add @monarch/button\n# or\nnpx monarch-ui@latest init && npx monarch-ui@latest add button select popover dialog`}
              />
            </div>
          </div>

          {/* Interactive System Panel Demo */}
          <div
            ref={stageRef}
            className="flex min-w-0 flex-col gap-5 rounded-[var(--mc-radius-lg)] border border-[var(--mc-primary)]/35 bg-[var(--mc-surface)] p-5 shadow-[var(--mc-shadow-lg)] sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-[var(--mc-border)] pb-3">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--mc-primary)]">
                  Live Interactive Surface
                </p>
                <p className="text-sm font-semibold text-[var(--mc-foreground)]">
                  Real @monarch/react Components
                </p>
              </div>
              <span className="rounded border border-[var(--mc-border)] bg-[var(--mc-muted)] px-2 py-0.5 font-mono text-[11px] text-[var(--mc-muted-foreground)]">
                {monarch.resolvedTheme.toUpperCase()}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <label className="text-xs font-semibold text-[var(--mc-muted-foreground)]">
                Active Designation
              </label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger aria-label="Active Designation">
                  <SelectValue placeholder="Choose class" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="shadow-monarch">Shadow Monarch</SelectItem>
                  <SelectItem value="system-architect">System Architect</SelectItem>
                  <SelectItem value="vanguard-s">S-Rank Vanguard</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="monarch" vfx="brackets" sfx>
                Execute Action
              </Button>
              <Popover>
                <PopoverTrigger className="mc-btn mc-btn--outline mc-btn--md">
                  Top Layer Popover
                </PopoverTrigger>
                <PopoverContent>
                  <div className="flex flex-col gap-2">
                    <p className="text-sm font-semibold text-[var(--mc-foreground)]">
                      Zero z-index battles
                    </p>
                    <p className="text-xs text-[var(--mc-muted-foreground)]">
                      Popover and Select promote to the browser Top Layer automatically.
                    </p>
                    <div className="flex justify-end">
                      <PopoverClose className="mc-btn mc-btn--monarch mc-btn--sm">
                        Close
                      </PopoverClose>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
              <Dialog>
                <DialogTrigger className="mc-btn mc-btn--secondary mc-btn--md">
                  Open Dialog
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Native Modal Focus Trap</DialogTitle>
                    <DialogDescription>
                      Built on HTML &lt;dialog&gt;.showModal() with WCAG keyboard trapping and
                      trigger focus restoration.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose className="mc-btn mc-btn--outline mc-btn--md">Dismiss</DialogClose>
                    <DialogClose className="mc-btn mc-btn--monarch mc-btn--md">Confirm</DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--mc-border)] pt-3">
              <span className="font-mono text-xs text-[var(--mc-muted-foreground)]">
                Trigger Canvas FX:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(['brackets', 'ring', 'sparks', 'scan'] as const).map((fx) => (
                  <button
                    key={fx}
                    type="button"
                    onClick={() => {
                      triggerStageEffect(fx);
                    }}
                    className="mc-focus-ring rounded-[var(--mc-radius-xs)] border border-[var(--mc-border)] bg-[var(--mc-muted)] px-2.5 py-1 font-mono text-xs text-[var(--mc-foreground)] hover:border-[var(--mc-primary)] hover:text-[var(--mc-primary)]"
                  >
                    {fx}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Four Distribution Paths */}
        <section className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h2 className="font-[var(--mc-font-display)] text-2xl font-bold text-[var(--mc-foreground)]">
              Four installation paths, one canonical source
            </h2>
            <p className="text-sm text-[var(--mc-muted-foreground)]">
              Copy full TypeScript component code into your repo or consume versioned workspace
              packages — with zero vendor lock-in.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Terminal,
                title: 'shadcn CLI Registry',
                desc: 'Install directly with npx shadcn@latest add @monarch/<name> via static /r/*.json schemas.',
                href: '/docs/registry',
              },
              {
                icon: Code2,
                title: 'Monarch CLI',
                desc: 'Run monarch-ui init, add, list, search, diff, and doctor with path-safe verification.',
                href: '/docs/cli',
              },
              {
                icon: Layers,
                title: 'NPM / Workspace Packages',
                desc: 'Import @monarch/core tokens & engine plus @monarch/react components with strict TS types.',
                href: '/docs/installation',
              },
              {
                icon: Zap,
                title: 'Manual & Vanilla TS',
                desc: 'Copy raw TSX/CSS files from every component page or use @monarch/core without React.',
                href: '/docs/installation',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  to={item.href}
                  className="mc-focus-ring group flex flex-col gap-3 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] p-5 transition-colors hover:border-[var(--mc-primary)]"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--mc-radius-xs)] border border-[var(--mc-primary)]/30 bg-[var(--mc-secondary)] text-[var(--mc-primary)]">
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <h3 className="text-sm font-bold text-[var(--mc-foreground)] group-hover:text-[var(--mc-primary)]">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--mc-muted-foreground)]">
                    {item.desc}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Dual Theme Side-by-Side Showcase */}
        <section className="flex flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-[var(--mc-font-display)] text-2xl font-bold text-[var(--mc-foreground)]">
                First-class Dark &amp; Light semantic tokens
              </h2>
              <p className="text-sm text-[var(--mc-muted-foreground)]">
                Both surfaces share one hierarchical --mc-* token architecture calibrated for WCAG
                2.2 AA contrast.
              </p>
            </div>
            <Link
              to="/themes"
              className="mc-focus-ring inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--mc-primary)] hover:underline"
            >
              <Sliders size={15} aria-hidden="true" />
              <span>Customize tokens in Theme Playground</span>
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {(['dark', 'light'] as const).map((mode) => (
              <div
                key={mode}
                data-theme={mode}
                className="flex flex-col gap-4 rounded-[var(--mc-radius-lg)] border border-[var(--mc-border)] bg-[var(--mc-background)] p-6 text-[var(--mc-foreground)]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--mc-primary)]">
                    Monarch {mode}
                  </span>
                  <span className="rounded bg-[var(--mc-muted)] px-2 py-0.5 font-mono text-[11px] text-[var(--mc-muted-foreground)]">
                    data-theme=&quot;{mode}&quot;
                  </span>
                </div>
                <div className="rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] p-4">
                  <p className="text-sm font-semibold text-[var(--mc-foreground)]">
                    System Status Panel
                  </p>
                  <p className="mt-1 text-xs text-[var(--mc-muted-foreground)]">
                    Surface elevation, semantic borders, and focus rings adapt automatically without
                    hardcoded hex overrides.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button variant="monarch" size="sm">
                      Primary Action
                    </Button>
                    <Button variant="outline" size="sm">
                      Secondary
                    </Button>
                    <Button variant="destructive" size="sm">
                      Destructive
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Engine CTA */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--mc-radius-lg)] border border-[var(--mc-border)] bg-[var(--mc-surface)] p-6">
          <div className="flex flex-col gap-1">
            <h2 className="font-[var(--mc-font-display)] text-xl font-bold text-[var(--mc-foreground)]">
              Inspect all 8 Canvas VFX &amp; Spring primitives live
            </h2>
            <p className="text-sm text-[var(--mc-muted-foreground)]">
              Zero idle loops when inactive, automatic prefers-reduced-motion degradation, and
              deterministic stepping for unit tests.
            </p>
          </div>
          <Link
            to="/engine/playground"
            className="mc-focus-ring inline-flex min-h-11 items-center gap-2 rounded-[var(--mc-radius)] bg-[var(--mc-primary)] px-5 text-sm font-semibold text-[var(--mc-primary-foreground)] hover:opacity-95"
          >
            <Sparkles size={15} aria-hidden="true" />
            <span>Open Effect Playground</span>
          </Link>
        </section>
      </div>
    </DocsLayout>
  );
}
