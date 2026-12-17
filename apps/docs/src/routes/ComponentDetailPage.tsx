import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { ComponentPreview } from '@/components/docs/ComponentPreview';
import { InstallPanel } from '@/components/docs/InstallPanel';
import { LivePropPlayground } from '@/components/docs/LivePropPlayground';
import type { TocHeading } from '@/components/docs/TableOfContents';
import { CodeBlock } from '@/components/shared/CodeBlock';
import { COMPONENT_DOCS, type ComponentDocSpec } from '@/examples/component-examples';
import {
  ENTERPRISE_COMPONENT_DOCS,
  type EnterpriseComponentDocSpec,
} from '@/examples/enterprise-component-examples';
import { PHASE4_5_COMPONENT_DOCS } from '@/examples/phase4-5-examples';
import { V03_COMPONENT_DOCS } from '@/examples/v03-examples';
import { DocsLayout } from '@/layouts/DocsLayout';
import { COMPONENT_CATALOG } from '@/lib/navigation';

type AnyComponentSpec = ComponentDocSpec | EnterpriseComponentDocSpec;

const ALL_STABLE_SLUGS: readonly string[] = COMPONENT_CATALOG.filter(
  (entry) => entry.status === 'stable',
).map((entry) => entry.slug);

function resolveSpec(slug: string | undefined): AnyComponentSpec | null {
  if (!slug) return null;
  if (slug === 'button' || slug === 'select' || slug === 'popover' || slug === 'dialog') {
    return COMPONENT_DOCS[slug];
  }
  return (
    ENTERPRISE_COMPONENT_DOCS[slug] ??
    PHASE4_5_COMPONENT_DOCS[slug] ??
    V03_COMPONENT_DOCS[slug] ??
    null
  );
}

function isLegacySpec(spec: AnyComponentSpec): spec is ComponentDocSpec {
  return 'examples' in spec;
}

export function ComponentDetailPage() {
  const { slug } = useParams();
  const spec = resolveSpec(slug);

  if (!spec) {
    return (
      <DocsLayout>
        <div className="mx-auto flex max-w-3xl flex-col gap-4 py-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1 text-xs text-[var(--mc-muted-foreground)]"
          >
            <Link to="/components" className="hover:text-[var(--mc-foreground)]">
              Components
            </Link>
            <ChevronRight size={13} aria-hidden="true" />
            <span>{slug ?? 'Unknown'}</span>
          </nav>
          <h1 className="font-[var(--mc-font-display)] text-3xl font-bold text-[var(--mc-foreground)]">
            Component Not Found
          </h1>
          <p className="text-sm text-[var(--mc-muted-foreground)]">
            The requested component slug does not exist in the Monarch Theme registry.
          </p>
          <div className="flex gap-3 pt-2">
            <Link
              to="/components"
              className="mc-focus-ring inline-flex min-h-10 items-center gap-2 rounded-[var(--mc-radius)] bg-[var(--mc-primary)] px-4 text-sm font-semibold text-[var(--mc-primary-foreground)]"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Back to Components</span>
            </Link>
          </div>
        </div>
      </DocsLayout>
    );
  }

  const hasExamples = isLegacySpec(spec);
  const headings: readonly TocHeading[] = [
    { id: 'preview', title: 'Interactive Preview' },
    { id: 'installation', title: 'Installation' },
    { id: 'usage', title: 'Usage' },
    ...(hasExamples ? [{ id: 'examples', title: 'Examples' }] : []),
    { id: 'api-reference', title: 'API Reference' },
    { id: 'accessibility', title: 'Accessibility' },
    { id: 'customization', title: 'Customization' },
    { id: 'related', title: 'Related Components' },
  ];

  const currentIdx = ALL_STABLE_SLUGS.indexOf(spec.slug);
  const prevSlug = currentIdx > 0 ? ALL_STABLE_SLUGS[currentIdx - 1] : undefined;
  const nextSlug =
    currentIdx >= 0 && currentIdx < ALL_STABLE_SLUGS.length - 1
      ? ALL_STABLE_SLUGS[currentIdx + 1]
      : undefined;
  const prevSpec = resolveSpec(prevSlug);
  const nextSpec = resolveSpec(nextSlug);

  const customCode = spec.customization.code;
  const customLooksLikeTsx = customCode.trimStart().startsWith('<');
  const customLanguage = hasExamples
    ? customLooksLikeTsx
      ? 'tsx'
      : 'css'
    : spec.customization.language;
  const customFilename = hasExamples
    ? customLooksLikeTsx
      ? `${spec.slug}-custom.tsx`
      : 'custom-tokens.css'
    : spec.customization.filename;

  return (
    <DocsLayout headings={headings}>
      <article className="mx-auto flex max-w-4xl flex-col gap-10 pb-12">
        <header className="flex flex-col gap-3 border-b border-[var(--mc-border)] pb-6">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[var(--mc-muted-foreground)]"
          >
            <Link
              to="/components"
              className="mc-focus-ring rounded hover:text-[var(--mc-foreground)]"
            >
              Components
            </Link>
            <ChevronRight size={13} aria-hidden="true" />
            <span className="font-medium text-[var(--mc-foreground)]">{spec.name}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-[var(--mc-font-display)] text-3xl font-bold text-[var(--mc-foreground)] sm:text-4xl">
              {spec.name}
            </h1>
            <span className="rounded bg-[var(--mc-secondary)] px-2.5 py-0.5 font-mono text-xs font-bold uppercase text-[var(--mc-primary)]">
              {spec.status}
            </span>
            <span className="rounded border border-[var(--mc-border)] bg-[var(--mc-surface)] px-2 py-0.5 font-mono text-xs text-[var(--mc-muted-foreground)]">
              v{spec.version}
            </span>
            <a
              href={`/r/${spec.slug}.json`}
              target="_blank"
              rel="noreferrer"
              className="mc-focus-ring rounded border border-[var(--mc-border)] px-2 py-0.5 font-mono text-xs text-[var(--mc-muted-foreground)] hover:border-[var(--mc-primary)] hover:text-[var(--mc-primary)]"
            >
              /r/{spec.slug}.json
            </a>
          </div>

          <p className="text-base leading-relaxed text-[var(--mc-muted-foreground)]">
            {spec.description}
          </p>
        </header>

        <section id="preview" className="scroll-mt-20 flex flex-col gap-4">
          <h2 className="font-[var(--mc-font-display)] text-xl font-bold text-[var(--mc-foreground)]">
            Interactive Preview
          </h2>
          <LivePropPlayground slug={spec.slug} name={spec.name} />
          {spec.renderInteractiveHero()}
        </section>

        <section id="installation" className="scroll-mt-20 flex flex-col gap-3">
          <h2 className="font-[var(--mc-font-display)] text-xl font-bold text-[var(--mc-foreground)]">
            Installation
          </h2>
          <InstallPanel componentName={spec.slug} />
        </section>

        <section id="usage" className="scroll-mt-20 flex flex-col gap-3">
          <h2 className="font-[var(--mc-font-display)] text-xl font-bold text-[var(--mc-foreground)]">
            Usage
          </h2>
          <CodeBlock code={spec.usageCode} language="tsx" filename={`${spec.slug}-usage.tsx`} />
        </section>

        {hasExamples ? (
          <section id="examples" className="scroll-mt-20 flex flex-col gap-6">
            <h2 className="font-[var(--mc-font-display)] text-xl font-bold text-[var(--mc-foreground)]">
              Examples
            </h2>
            {spec.examples.map((example) => (
              <div key={example.id} className="flex flex-col gap-2.5">
                <h3 className="text-base font-semibold text-[var(--mc-foreground)]">
                  {example.title}
                </h3>
                <p className="text-sm text-[var(--mc-muted-foreground)]">{example.description}</p>
                <ComponentPreview
                  title={example.title}
                  filename={`${example.id}.tsx`}
                  code={example.code}
                >
                  {example.render()}
                </ComponentPreview>
              </div>
            ))}
          </section>
        ) : null}

        <section id="api-reference" className="scroll-mt-20 flex flex-col gap-3">
          <h2 className="font-[var(--mc-font-display)] text-xl font-bold text-[var(--mc-foreground)]">
            API Reference
          </h2>
          <div className="overflow-x-auto rounded-[var(--mc-radius)] border border-[var(--mc-border)]">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-[var(--mc-border)] bg-[var(--mc-muted)] text-xs uppercase tracking-wider text-[var(--mc-muted-foreground)]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Component</th>
                  <th className="px-4 py-2.5 font-semibold">Prop</th>
                  <th className="px-4 py-2.5 font-semibold">Type</th>
                  <th className="px-4 py-2.5 font-semibold">Default</th>
                  <th className="px-4 py-2.5 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--mc-border)] bg-[var(--mc-surface)] text-xs">
                {spec.propsTable.map((row) => (
                  <tr key={`${row.component}-${row.prop}`}>
                    <td className="px-4 py-3 font-mono font-semibold text-[var(--mc-foreground)]">
                      {row.component}
                    </td>
                    <td className="px-4 py-3 font-mono text-[var(--mc-primary)]">{row.prop}</td>
                    <td className="px-4 py-3 font-mono text-[var(--mc-muted-foreground)]">
                      {row.type}
                    </td>
                    <td className="px-4 py-3 font-mono text-[var(--mc-muted-foreground)]">
                      {row.defaultValue}
                    </td>
                    <td className="px-4 py-3 text-[var(--mc-foreground)]">{row.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="accessibility" className="scroll-mt-20 flex flex-col gap-3">
          <h2 className="font-[var(--mc-font-display)] text-xl font-bold text-[var(--mc-foreground)]">
            Accessibility
          </h2>
          <ul className="flex flex-col gap-2 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] p-5 text-sm text-[var(--mc-foreground)]">
            {spec.accessibility.map((point) => (
              <li key={point} className="flex gap-2.5 leading-relaxed">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--mc-primary)]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="customization" className="scroll-mt-20 flex flex-col gap-3">
          <h2 className="font-[var(--mc-font-display)] text-xl font-bold text-[var(--mc-foreground)]">
            Customization
          </h2>
          <p className="text-sm text-[var(--mc-muted-foreground)]">{spec.customization.summary}</p>
          <div className="flex flex-wrap gap-1.5">
            {spec.customization.tokens.map((token) => (
              <code
                key={token}
                className="rounded border border-[var(--mc-border)] bg-[var(--mc-surface)] px-2 py-0.5 font-mono text-xs text-[var(--mc-primary)]"
              >
                {token}
              </code>
            ))}
          </div>
          <CodeBlock code={customCode} language={customLanguage} filename={customFilename} />
        </section>

        <section id="related" className="scroll-mt-20 flex flex-col gap-3">
          <h2 className="font-[var(--mc-font-display)] text-xl font-bold text-[var(--mc-foreground)]">
            Related Components
          </h2>
          <div className="flex flex-wrap gap-2">
            {spec.related.map((rel) => (
              <Link
                key={rel.slug}
                to={`/components/${rel.slug}`}
                className="mc-focus-ring rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] px-4 py-2 text-sm font-medium text-[var(--mc-foreground)] hover:border-[var(--mc-primary)] hover:text-[var(--mc-primary)]"
              >
                {rel.name}
              </Link>
            ))}
          </div>
        </section>

        <nav
          aria-label="Component pagination"
          className="grid gap-3 border-t border-[var(--mc-border)] pt-6 sm:grid-cols-2"
        >
          {prevSpec ? (
            <Link
              to={`/components/${prevSpec.slug}`}
              className="mc-focus-ring flex items-center gap-3 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] p-4 hover:border-[var(--mc-primary)]"
            >
              <ArrowLeft
                size={16}
                aria-hidden="true"
                className="text-[var(--mc-muted-foreground)]"
              />
              <div>
                <p className="text-xs text-[var(--mc-muted-foreground)]">Previous</p>
                <p className="text-sm font-semibold text-[var(--mc-foreground)]">{prevSpec.name}</p>
              </div>
            </Link>
          ) : (
            <div />
          )}
          {nextSpec ? (
            <Link
              to={`/components/${nextSpec.slug}`}
              className="mc-focus-ring flex items-center justify-end gap-3 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] p-4 text-right hover:border-[var(--mc-primary)]"
            >
              <div>
                <p className="text-xs text-[var(--mc-muted-foreground)]">Next</p>
                <p className="text-sm font-semibold text-[var(--mc-foreground)]">{nextSpec.name}</p>
              </div>
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="text-[var(--mc-muted-foreground)]"
              />
            </Link>
          ) : null}
        </nav>
      </article>
    </DocsLayout>
  );
}
