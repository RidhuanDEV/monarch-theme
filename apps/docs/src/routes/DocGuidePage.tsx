import { ArrowRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import type { TocHeading } from '@/components/docs/TableOfContents';
import { CodeBlock } from '@/components/shared/CodeBlock';
import { REGISTRY_ITEMS } from '@/generated/registry-data';
import { DocsLayout } from '@/layouts/DocsLayout';
import { COMPONENT_CATALOG, VERSION } from '@/lib/navigation';

interface GuideSection {
  readonly id: string;
  readonly heading: string;
  readonly body: readonly string[];
  readonly code?: {
    readonly code: string;
    readonly language: 'bash' | 'tsx' | 'ts' | 'css' | 'json';
    readonly filename?: string;
  };
}

interface GuideDocument {
  readonly slug: string;
  readonly category: string;
  readonly title: string;
  readonly summary: string;
  readonly sections: readonly GuideSection[];
  readonly nextLink?: { readonly label: string; readonly href: string };
}

const GUIDES: Record<string, GuideDocument> = {
  introduction: {
    slug: 'introduction',
    category: 'Getting Started',
    title: 'Introduction',
    summary:
      'Monarch Theme is a React + TypeScript design system, shadcn-compatible source registry, CLI, and framework-agnostic Canvas 2D VFX/Spring engine.',
    sections: [
      {
        id: 'philosophy',
        heading: 'Design Philosophy',
        body: [
          'Every component ships with accessible keyboard behavior, WCAG 2.2 AA contrast in both dark and light modes, and zero forced lock-in: consume versioned packages (@monarch/core, @monarch/react) or copy source files directly via shadcn CLI / monarch-ui CLI.',
          'Visual effects and WebAudio feedback are progressive enhancements. Canvas VFX stays completely idle when no effect is active and respects prefers-reduced-motion; audio cues default to OFF until explicitly opted in.',
        ],
      },
      {
        id: 'ecosystem-architecture',
        heading: 'Packages & Layers',
        body: [
          '@monarch/core holds semantic CSS tokens (--mc-*), optional Tailwind v4 @theme bridge, SSR-safe Spring physics, Canvas 2D MonarchFX (8 primitives), and procedural WebAudio SFX.',
          '@monarch/react wraps @monarch/core with MonarchProvider, useMonarch, and accessible Top Layer React components (Button, Select, Popover, Dialog).',
          'monarch-ui CLI and /r/*.json registry files expose the exact same canonical component source for copy-into-repo workflows.',
        ],
      },
    ],
    nextLink: { label: 'Installation Guide', href: '/docs/installation' },
  },

  installation: {
    slug: 'installation',
    category: 'Getting Started',
    title: 'Installation',
    summary:
      'Step-by-step setup for Vite + React, Next.js App Router, manual source copy, and framework-agnostic Vanilla TypeScript.',
    sections: [
      {
        id: 'vite-react',
        heading: 'Vite + React',
        body: [
          'Import @monarch/core/styles.css and @monarch/react/styles.css at your application entry, then wrap your app in MonarchProvider.',
          'Note: Packages are versioned at v0.2.0 in this monorepo and via GitHub Releases / shadcn-compatible `/r/*.json` registry. Install via the registry CLI, link directly via pnpm workspace, or install published packages from npm.',
        ],
        code: {
          language: 'tsx',
          filename: 'src/main.tsx',
          code: `import '@monarch/core/styles.css';
import '@monarch/react/styles.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MonarchProvider } from '@monarch/react';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MonarchProvider defaultTheme="dark">
      <App />
    </MonarchProvider>
  </StrictMode>,
);`,
        },
      },
      {
        id: 'nextjs-app-router',
        heading: 'Next.js App Router',
        body: [
          'All interactive exports from @monarch/react include the "use client" directive. Import CSS in app/layout.tsx and wrap children inside a client Providers boundary.',
        ],
        code: {
          language: 'tsx',
          filename: 'app/providers.tsx',
          code: `'use client';

import type { ReactNode } from 'react';
import { MonarchProvider } from '@monarch/react';

export function Providers({ children }: { readonly children: ReactNode }) {
  return <MonarchProvider defaultTheme="system">{children}</MonarchProvider>;
}`,
        },
      },
      {
        id: 'shadcn-manual',
        heading: 'shadcn CLI & Manual Source Ownership',
        body: [
          'Configure the @monarch registry namespace in components.json or copy the exact source from any component page Manual tab.',
        ],
        code: {
          language: 'json',
          filename: 'components.json',
          code: `{
  "registries": {
    "@monarch": "https://<your-docs-host>/r/{name}.json"
  }
}`,
        },
      },
      {
        id: 'vanilla-ts',
        heading: 'Vanilla TypeScript (No React)',
        body: [
          '@monarch/core has zero React dependency. Use tokens, Spring physics, MonarchFX, and MonarchAudio in any DOM or SSR environment.',
        ],
        code: {
          language: 'ts',
          filename: 'src/main.ts',
          code: `import '@monarch/core/styles.css';
import { applyTheme, createMonarchFX, createSpring } from '@monarch/core';

applyTheme('dark');
const fx = createMonarchFX({ enabled: true });
const spring = createSpring({ initialValue: 0, target: 1, stiffness: 260, damping: 24 });
fx.play('brackets', { x: 240, y: 180, width: 180, height: 52 });
spring.step(1 / 60);`,
        },
      },
    ],
    nextLink: { label: 'CLI Reference', href: '/docs/cli' },
  },

  cli: {
    slug: 'cli',
    category: 'Getting Started',
    title: 'CLI (monarch-ui)',
    summary:
      'Initialize Monarch Theme, install registry components into your source tree, inspect diffs before overwriting, and diagnose project setup.',
    sections: [
      {
        id: 'commands',
        heading: 'Available Commands',
        body: [
          'monarch-ui init — detects Vite / Next.js / React project structure, writes monarch.json, and scaffolds base styles.',
          'monarch-ui add <component...> — resolves registry dependencies recursively, validates payload schema and target paths against traversal, and writes owned source files.',
          'monarch-ui list / search <query> / info <name> — browse available registry entries without network mutations.',
          'monarch-ui diff <name> — compares local customized source against the canonical registry version before updating.',
          'monarch-ui doctor — verifies TypeScript, CSS token imports, React version, and monarch.json integrity.',
        ],
        code: {
          language: 'bash',
          filename: 'CLI workflow',
          code: `npx monarch-ui@latest init
npx monarch-ui@latest list
npx monarch-ui@latest add button select popover dialog
npx monarch-ui@latest diff button
npx monarch-ui@latest doctor`,
        },
      },
    ],
    nextLink: { label: 'Monorepo & Structure', href: '/docs/monorepo' },
  },

  monorepo: {
    slug: 'monorepo',
    category: 'Getting Started',
    title: 'Monorepo & Structure',
    summary:
      'pnpm workspace architecture keeping @monarch/core, @monarch/react, monarch-ui CLI, static registry artifacts, verification fixtures, and interactive docs cleanly separated.',
    sections: [
      {
        id: 'layout',
        heading: 'Workspace Layout',
        body: [
          'packages/core — framework-agnostic CSS tokens, Spring physics, Canvas 2D VFX engine, and WebAudio SFX.',
          'packages/react — React provider, hooks, and Top Layer UI components.',
          'packages/cli — monarch-ui TypeScript CLI with safe path/symlink validation.',
          'registry/ — metadata definitions and build-generated shadcn-compatible JSON artifacts.',
          'apps/docs — this interactive documentation site, playgrounds, and static /r/*.json endpoints.',
          'fixtures/ — vite-consumer, next-consumer, and vanilla-consumer build/type/render verification targets.',
        ],
      },
    ],
    nextLink: { label: 'Theming & Tokens', href: '/docs/theming' },
  },

  theming: {
    slug: 'theming',
    category: 'Design System',
    title: 'Theming & Tokens',
    summary:
      'Three-layer token hierarchy (raw primitives, semantic --mc-* tokens, and Monarch signature accents) with native Dark, Light, and System modes.',
    sections: [
      {
        id: 'token-layers',
        heading: 'Token Layers',
        body: [
          'Semantic tokens (--mc-background, --mc-surface, --mc-foreground, --mc-primary, --mc-border, --mc-ring, --mc-destructive) drive every component so themes remain consistent across dark and light modes.',
          'Signature tokens (--mc-glow, --mc-glow-intensity, --mc-bracket-color, --mc-scan-color, --mc-spark-color) govern HUD accents and Canvas VFX colors without polluting base UI contrast.',
          'An optional Tailwind v4 bridge (@monarch/core/tailwind.css) maps --mc-* variables into @theme utilities when desired.',
        ],
        code: {
          language: 'css',
          filename: 'Theme override example',
          code: `:root, [data-theme="dark"] {
  --mc-primary: #38bdf8;
  --mc-accent: #818cf8;
  --mc-radius: 0.5rem;
}

[data-theme="light"] {
  --mc-primary: #0284c7;
  --mc-background: #f8fafc;
}`,
        },
      },
    ],
    nextLink: { label: 'Open Theme Playground', href: '/themes' },
  },

  accessibility: {
    slug: 'accessibility',
    category: 'Design System',
    title: 'Motion & Accessibility',
    summary:
      'WCAG 2.2 AA contrast targets, native Top Layer focus management, keyboard matrices, and three-level motion preferences.',
    sections: [
      {
        id: 'wcag-floor',
        heading: 'Accessibility Guarantees',
        body: [
          'Interactive controls implement all 5 states (default, hover, active, :focus-visible 3:1 ring, disabled) with pointer/not-allowed cursors.',
          'Dialog uses native <dialog>.showModal() with circular Tab trapping and trigger focus restoration; Select and Popover use Top Layer Popover API with full Escape and arrow-key support.',
          'Every component test suite runs axe-core automated accessibility assertions alongside keyboard interaction tests.',
        ],
      },
      {
        id: 'motion-policy',
        heading: 'Motion Policy (system | reduced | off)',
        body: [
          'MonarchProvider honors prefers-reduced-motion automatically in system mode and exposes explicit reduced and off overrides via data-motion and MonarchFX.setMotion().',
        ],
      },
    ],
    nextLink: { label: 'VFX & Spring Engine', href: '/docs/engine' },
  },

  engine: {
    slug: 'engine',
    category: 'Monarch Engine',
    title: 'VFX & Spring Engine',
    summary:
      'SSR-safe Canvas 2D effect orchestrator (8 primitives) and deterministic damped harmonic Spring physics with zero idle animation loops.',
    sections: [
      {
        id: 'primitives',
        heading: 'Eight Built-In Primitives',
        body: [
          'brackets (corner HUD lock-on), ring (expanding diamond/circle ripple), sparks (rising telemetry particles), scan (bounding-box beam sweep), shards (geometric burst), ticks (radial precision ticks), notice (floating status label), and spring (physics scalar interpolation on the shared engine clock).',
          'Canvas mounts lazily on first playback, auto-pauses when document.visibilityState === "hidden", stops requestAnimationFrame immediately when active effects reach zero, and supports deterministic advance(dt) for unit tests.',
        ],
        code: {
          language: 'ts',
          filename: 'engine-usage.ts',
          code: `import { createMonarchFX } from '@monarch/core';

const fx = createMonarchFX({ enabled: true, intensity: 1, motion: 'system' });
const id = fx.play('brackets', { target: buttonEl, duration: 420 });
fx.play('sparks', { target: buttonEl, count: 14 });
// Clean up on unmount:
fx.stop(id);
fx.destroy();`,
        },
      },
    ],
    nextLink: { label: 'Open Effect Playground', href: '/engine/playground' },
  },

  audio: {
    slug: 'audio',
    category: 'Monarch Engine',
    title: 'Audio Engine (SFX)',
    summary:
      'Zero-asset procedural WebAudio synthesizer with 8 subtle UI cues, muted by default until explicitly enabled by the user.',
    sections: [
      {
        id: 'cues',
        heading: 'Opt-In Sound Cues',
        body: [
          'Available cues: click, hover, open, close, success, error, confirm, notification.',
          'Audio is OFF by default in both @monarch/core and MonarchProvider. Enabling SFX requires user opt-in and degrades silently when AudioContext is unavailable or suspended.',
        ],
        code: {
          language: 'ts',
          filename: 'audio-usage.ts',
          code: `import { createMonarchAudio } from '@monarch/core';

const audio = createMonarchAudio({ enabled: false, volume: 0.25 });
// Inside a user gesture handler:
audio.setSfxEnabled(true);
audio.playSfx('confirm');`,
        },
      },
    ],
    nextLink: { label: 'Registry Architecture', href: '/docs/registry' },
  },

  registry: {
    slug: 'registry',
    category: 'Registry',
    title: 'Registry Architecture',
    summary:
      'How Monarch builds, validates, and serves shadcn-compatible /r/*.json endpoints directly from canonical workspace source files.',
    sections: [
      {
        id: 'pipeline',
        heading: 'Canonical Source Pipeline',
        body: [
          'scripts/build-registry.ts reads registry/metadata/items.json and embeds the live TypeScript/CSS source from packages/react into registry/generated/registry.json and registry/generated/<name>.json.',
          'scripts/generate-docs.ts syncs those exact JSON payloads into apps/docs/public/r/*.json and generates typed metadata for the docs InstallPanel — eliminating source drift.',
          'scripts/validate-registry.ts enforces schema compliance, non-empty content, valid dependency references, and zero stale diffs in CI.',
        ],
        code: {
          language: 'bash',
          filename: 'Rebuild & validate registry',
          code: `pnpm build:registry
pnpm validate:registry`,
        },
      },
    ],
    nextLink: { label: 'Browse Components', href: '/components' },
  },

  changelog: {
    slug: 'changelog',
    category: 'Resources',
    title: 'Changelog',
    summary: `Release history for Monarch Theme (current workspace version v${VERSION}).`,
    sections: [
      {
        id: 'v0-1-0',
        heading: `v${VERSION} — Foundation, React Components, Registry, CLI & Docs`,
        body: [
          'Core (@monarch/core): hierarchical --mc-* Dark/Light tokens, Tailwind v4 bridge, SSR-safe Spring physics, 8-primitive Canvas 2D MonarchFX engine, and 8-cue opt-in WebAudio synthesizer.',
          'React (@monarch/react): MonarchProvider, useMonarch, Button, Select, Popover, and Dialog built on native Top Layer APIs with WCAG 2.2 AA accessibility and axe-core test coverage.',
          'Registry & CLI: shadcn-compatible /r/*.json pipeline, monarch-ui CLI (init, add, list, search, info, diff, doctor), and multi-framework consumer fixtures (Vite, Next.js, Vanilla).',
          'Interactive Docs: component previews with live prop controls, Theme Playground, Effect Playground, Cmd+K search, and static registry endpoints.',
        ],
      },
    ],
    nextLink: { label: 'Roadmap', href: '/docs/roadmap' },
  },

  roadmap: {
    slug: 'roadmap',
    category: 'Resources',
    title: 'Roadmap',
    summary:
      'Tracked post-foundation component expansion and ecosystem milestones. Stable components are live now; planned items are explicitly labeled.',
    sections: [
      {
        id: 'next-components',
        heading: 'Planned Components',
        body: COMPONENT_CATALOG.filter((c) => c.status === 'planned').map(
          (c) => `${c.name} (${c.category}) — ${c.description}`,
        ),
      },
    ],
    nextLink: { label: 'Contributing Guide', href: '/docs/contributing' },
  },

  contributing: {
    slug: 'contributing',
    category: 'Resources',
    title: 'Contributing',
    summary:
      'Development workflow, strict TypeScript standards, accessibility bar, and verification checks required for every contribution.',
    sections: [
      {
        id: 'standards',
        heading: 'Engineering Standards',
        body: [
          'Strict TypeScript everywhere: zero any, zero type assertions (as Type except as const), zero @ts-ignore.',
          'Every new component requires dark/light token verification, keyboard navigation tests, axe-core accessibility assertions, a registry metadata entry, and an interactive docs page.',
          'Run pnpm check, pnpm validate:registry, pnpm wc:check, and pnpm wc:test before opening a pull request.',
        ],
        code: {
          language: 'bash',
          filename: 'Full local validation',
          code: `pnpm install
pnpm check
pnpm validate:registry
pnpm wc:check
pnpm wc:test`,
        },
      },
    ],
  },
};

export function DocGuidePage() {
  const { slug } = useParams();
  const guide = slug ? GUIDES[slug] : GUIDES.introduction;

  if (!guide) {
    return (
      <DocsLayout>
        <div className="mx-auto flex max-w-3xl flex-col gap-4 py-8">
          <h1 className="font-[var(--mc-font-display)] text-3xl font-bold text-[var(--mc-foreground)]">
            Guide Not Found
          </h1>
          <p className="text-sm text-[var(--mc-muted-foreground)]">
            No documentation page exists for <code className="font-mono">/docs/{slug}</code>.
          </p>
          <Link
            to="/docs/introduction"
            className="mc-focus-ring inline-flex w-fit items-center gap-2 rounded-[var(--mc-radius)] bg-[var(--mc-primary)] px-4 py-2 text-sm font-semibold text-[var(--mc-primary-foreground)]"
          >
            Go to Introduction
          </Link>
        </div>
      </DocsLayout>
    );
  }

  const headings: readonly TocHeading[] = guide.sections.map((s) => ({
    id: s.id,
    title: s.heading,
  }));

  return (
    <DocsLayout headings={headings}>
      <article className="mx-auto flex max-w-3xl flex-col gap-8 pb-12">
        <header className="flex flex-col gap-2 border-b border-[var(--mc-border)] pb-6">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--mc-primary)]">
            {guide.category}
          </p>
          <h1 className="font-[var(--mc-font-display)] text-3xl font-bold text-[var(--mc-foreground)] sm:text-4xl">
            {guide.title}
          </h1>
          <p className="text-base leading-relaxed text-[var(--mc-muted-foreground)]">
            {guide.summary}
          </p>
        </header>

        {guide.sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-20 flex flex-col gap-3">
            <h2 className="font-[var(--mc-font-display)] text-xl font-bold text-[var(--mc-foreground)]">
              {section.heading}
            </h2>
            {section.body.map((paragraph) => (
              <p
                key={paragraph}
                className="text-sm leading-relaxed text-[var(--mc-muted-foreground)]"
              >
                {paragraph}
              </p>
            ))}
            {section.code ? (
              <CodeBlock
                code={section.code.code}
                language={section.code.language}
                {...(section.code.filename ? { filename: section.code.filename } : {})}
              />
            ) : null}
          </section>
        ))}

        {guide.slug === 'registry' ? (
          <section className="flex flex-col gap-3">
            <h2 className="font-[var(--mc-font-display)] text-xl font-bold text-[var(--mc-foreground)]">
              Published Static Endpoints ({REGISTRY_ITEMS.length})
            </h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {REGISTRY_ITEMS.map((item) => (
                <a
                  key={item.name}
                  href={`/r/${item.name}.json`}
                  target="_blank"
                  rel="noreferrer"
                  className="mc-focus-ring flex items-center justify-between rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] px-3.5 py-2.5 text-xs hover:border-[var(--mc-primary)]"
                >
                  <span className="font-mono font-semibold text-[var(--mc-foreground)]">
                    /r/{item.name}.json
                  </span>
                  <span className="font-mono text-[var(--mc-muted-foreground)]">
                    {item.files.length} {item.files.length === 1 ? 'file' : 'files'}
                  </span>
                </a>
              ))}
            </div>
          </section>
        ) : null}

        {guide.nextLink ? (
          <div className="border-t border-[var(--mc-border)] pt-6">
            <Link
              to={guide.nextLink.href}
              className="mc-focus-ring inline-flex items-center gap-2 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--mc-foreground)] hover:border-[var(--mc-primary)] hover:text-[var(--mc-primary)]"
            >
              <span>Next: {guide.nextLink.label}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </article>
    </DocsLayout>
  );
}
