import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { App } from '@/app/App';
import { REGISTRY_ITEMS } from '@/generated/registry-data';
import { SIDEBAR_NAV } from '@/lib/navigation';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-motion');
  document.documentElement.removeAttribute('data-mc-density');
  document.documentElement.removeAttribute('data-mc-contrast');
  document.documentElement.removeAttribute('dir');
  vi.restoreAllMocks();
});

function renderRoute(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  );
}

describe('Monarch Docs Application', () => {
  it('renders homepage with interactive components and core CTAs', () => {
    renderRoute('/');
    expect(screen.getByRole('heading', { name: /own the source/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /get started/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /browse components/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /execute action/i })).toBeTruthy();
  });

  it('renders every route linked in SIDEBAR_NAV without 404 or missing guide errors', () => {
    const hrefs = SIDEBAR_NAV.flatMap((section) => section.items.map((item) => item.href));
    expect(hrefs.length).toBeGreaterThan(10);

    for (const href of hrefs) {
      renderRoute(href);
      expect(screen.queryByRole('heading', { name: /page not found/i })).toBeNull();
      expect(screen.queryByRole('heading', { name: /guide not found/i })).toBeNull();
      expect(screen.queryByRole('heading', { name: /component not found/i })).toBeNull();
      cleanup();
    }
  });

  it('opens global Cmd+K search palette, filters items, and navigates to Dialog docs', async () => {
    const user = userEvent.setup();
    renderRoute('/');

    await user.keyboard('{Control>}k{/Control}');
    const searchInput = await screen.findByRole('searchbox', { name: /search documentation/i });
    await user.type(searchInput, 'dialog');

    const dialogResult = await screen.findByRole('option', { name: /dialog/i });
    await user.click(dialogResult);

    expect(await screen.findByRole('heading', { level: 1, name: /^dialog$/i })).toBeTruthy();
  });

  it('persists package manager selection and switches ComponentPreview Preview/Code + Copy', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const { container } = renderRoute('/components/button');

    const bunBtn = await screen.findByRole('button', { name: /^bun$/i });
    await user.click(bunBtn);
    expect(window.localStorage.getItem('monarch-docs-pm')).toBe('bun');
    expect(container.textContent).toMatch(/bunx --bun shadcn@latest add @monarch\/button/i);

    const codeTabs = screen.getAllByRole('tab', { name: /^code$/i });
    const firstCodeTab = codeTabs[0];
    expect(firstCodeTab).toBeTruthy();
    if (firstCodeTab) {
      await user.click(firstCodeTab);
    }

    const copyButtons = screen.getAllByRole('button', { name: /copy example code/i });
    const firstCopyBtn = copyButtons[0];
    expect(firstCopyBtn).toBeTruthy();
    if (firstCopyBtn) {
      await user.click(firstCopyBtn);
    }
    await waitFor(() => {
      expect(writeText).toHaveBeenCalled();
    });
  });

  it('cycles theme mode and persists choice in Theme Playground', async () => {
    const user = userEvent.setup();
    renderRoute('/themes');

    const emeraldPreset = screen.getByRole('button', { name: /emerald/i });
    await user.click(emeraldPreset);
    expect(screen.getAllByText(/#34d399/i).length).toBeGreaterThanOrEqual(2);

    const saveBtn = screen.getByRole('button', { name: /^save$/i });
    await user.click(saveBtn);
    expect(window.localStorage.getItem('monarch-docs-custom-theme-v1')).toContain('Emerald');

    const themeToggle = screen.getByRole('button', { name: /switch theme/i });
    await user.click(themeToggle);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('renders all 8 primitives in Effect Playground and triggers spring cleanly', async () => {
    const user = userEvent.setup();
    renderRoute('/engine/playground');

    for (const primitive of [
      'brackets',
      'ring',
      'sparks',
      'scan',
      'shards',
      'ticks',
      'notice',
      'spring',
    ]) {
      expect(screen.getByRole('button', { name: primitive })).toBeTruthy();
    }

    await user.click(screen.getByRole('button', { name: 'spring' }));
    await user.click(screen.getByRole('button', { name: /^play$/i }));
    expect(screen.getByText(/spring scalar output/i)).toBeTruthy();
  });

  it('ships valid static /r/*.json registry files matching generated REGISTRY_ITEMS', () => {
    const publicRegistryDir = resolve(import.meta.dirname, '..', 'public', 'r');
    const indexPath = resolve(publicRegistryDir, 'registry.json');
    expect(existsSync(indexPath)).toBe(true);

    const parsedIndex: unknown = JSON.parse(readFileSync(indexPath, 'utf8'));
    expect(typeof parsedIndex).toBe('object');
    expect(parsedIndex).not.toBeNull();

    for (const item of REGISTRY_ITEMS) {
      const itemPath = resolve(publicRegistryDir, `${item.name}.json`);
      expect(existsSync(itemPath)).toBe(true);
      const raw = readFileSync(itemPath, 'utf8');
      expect(raw.length).toBeGreaterThan(20);
    }
  });

  it('renders /blocks showcase, filters categories, and switches Pricing localization (USD / IDR)', async () => {
    const user = userEvent.setup();
    renderRoute('/blocks');

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Enterprise UI Blocks & Application Templates/i,
      }),
    ).toBeTruthy();

    await user.click(screen.getByRole('tab', { name: 'Pricing' }));
    expect(
      screen.getByRole('region', { name: /Localized Pricing & Subscription Block/i }),
    ).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'id-ID (IDR)' }));
    expect(screen.getByText(/Untuk tim produk dan prototipe awal/i)).toBeTruthy();
  });

  it('switches Theme Builder density, contrast, RTL direction via Monarch Select and generates validated JSON v1', async () => {
    const user = userEvent.setup();
    const { container } = renderRoute('/themes');

    await user.click(await screen.findByRole('combobox', { name: 'Density' }));
    await user.click(screen.getByRole('option', { name: 'Compact' }));

    await user.click(screen.getByRole('combobox', { name: 'Contrast mode' }));
    await user.click(screen.getByRole('option', { name: 'High' }));

    await user.click(screen.getByRole('combobox', { name: 'Layout direction' }));
    await user.click(screen.getByRole('option', { name: 'RTL' }));

    expect(
      container.querySelector('[data-mc-density="compact"][data-mc-contrast="high"][dir="rtl"]'),
    ).toBeTruthy();

    await user.click(screen.getByRole('button', { name: /Validated JSON \(v1\)/i }));
    expect(screen.getByText(/monarch-theme\.json/i)).toBeTruthy();
  });

  it('updates live Button instance and generated JSX in LivePropPlayground', async () => {
    const user = userEvent.setup();
    const { container } = renderRoute('/components/button');

    const labelInput = await screen.findByLabelText('Playground button label');
    await user.clear(labelInput);
    await user.type(labelInput, 'Launch Cluster');

    expect(screen.getByRole('button', { name: 'Launch Cluster' })).toBeTruthy();
    expect(container.textContent).toContain('Launch Cluster');
  });
});
