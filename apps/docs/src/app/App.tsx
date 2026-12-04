import { Link, Navigate, Route, Routes } from 'react-router-dom';

import { MonarchProvider } from '@monarch/react';

import { DocsLayout } from '@/layouts/DocsLayout';
import { DocsPreferencesProvider } from '@/providers/docs-preferences';
import { ComponentDetailPage } from '@/routes/ComponentDetailPage';
import { ComponentsIndexPage } from '@/routes/ComponentsIndexPage';
import { DocGuidePage } from '@/routes/DocGuidePage';
import { EffectPlaygroundPage } from '@/routes/EffectPlaygroundPage';
import { HomePage } from '@/routes/HomePage';
import { ThemePlaygroundPage } from '@/routes/ThemePlaygroundPage';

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
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/docs" element={<Navigate to="/docs/introduction" replace />} />
      <Route path="/docs/:slug" element={<DocGuidePage />} />
      <Route path="/components" element={<ComponentsIndexPage />} />
      <Route path="/components/:slug" element={<ComponentDetailPage />} />
      <Route path="/themes" element={<ThemePlaygroundPage />} />
      <Route path="/engine/playground" element={<EffectPlaygroundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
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
