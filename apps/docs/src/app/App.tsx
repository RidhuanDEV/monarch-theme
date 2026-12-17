import { lazy, Suspense } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';

import { MonarchProvider } from '@monarch/react';

import { DocsLayout } from '@/layouts/DocsLayout';
import { DocsPreferencesProvider } from '@/providers/docs-preferences';
import { HomePage } from '@/routes/HomePage';

const BlocksPage = lazy(() =>
  import('@/routes/BlocksPage').then((m) => ({ default: m.BlocksPage })),
);
const ComponentDetailPage = lazy(() =>
  import('@/routes/ComponentDetailPage').then((m) => ({ default: m.ComponentDetailPage })),
);
const ComponentsIndexPage = lazy(() =>
  import('@/routes/ComponentsIndexPage').then((m) => ({ default: m.ComponentsIndexPage })),
);
const DocGuidePage = lazy(() =>
  import('@/routes/DocGuidePage').then((m) => ({ default: m.DocGuidePage })),
);
const EffectPlaygroundPage = lazy(() =>
  import('@/routes/EffectPlaygroundPage').then((m) => ({ default: m.EffectPlaygroundPage })),
);
const ThemePlaygroundPage = lazy(() =>
  import('@/routes/ThemePlaygroundPage').then((m) => ({ default: m.ThemePlaygroundPage })),
);

function RouteLoadingFallback() {
  return (
    <DocsLayout>
      <div className="mx-auto flex max-w-4xl items-center gap-3 py-16 text-sm text-[var(--mc-muted-foreground)]">
        <span data-slot="spinner" data-size="sm" role="status" aria-label="Loading page" />
        <span>Loading documentation...</span>
      </div>
    </DocsLayout>
  );
}

function NotFoundPage() {
  return (
    <DocsLayout>
      <div className="mx-auto flex max-w-2xl flex-col gap-4 py-12">
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--mc-primary)]">
          404
        </p>
        <h1 className="font-[var(--mc-font-display)] text-3xl font-bold text-[var(--mc-foreground)]">
          Page Not Found
        </h1>
        <p className="text-sm text-[var(--mc-muted-foreground)]">
          The requested documentation route does not exist.
        </p>
        <Link
          to="/"
          className="mc-focus-ring inline-flex w-fit items-center rounded-[var(--mc-radius)] bg-[var(--mc-primary)] px-4 py-2 text-sm font-semibold text-[var(--mc-primary-foreground)]"
        >
          Return Home
        </Link>
      </div>
    </DocsLayout>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/docs" element={<Navigate to="/docs/introduction" replace />} />
        <Route path="/docs/:slug" element={<DocGuidePage />} />
        <Route path="/components" element={<ComponentsIndexPage />} />
        <Route path="/components/:slug" element={<ComponentDetailPage />} />
        <Route path="/blocks" element={<BlocksPage />} />
        <Route path="/themes" element={<ThemePlaygroundPage />} />
        <Route path="/engine/playground" element={<EffectPlaygroundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export function App() {
  return (
    <MonarchProvider defaultTheme="dark">
      <DocsPreferencesProvider>
        <AppRoutes />
      </DocsPreferencesProvider>
    </MonarchProvider>
  );
}
