import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  AppShell,
  CalendarScheduler,
  CollapsibleSidebar,
  computeLineDiff,
  ContextMenu,
  CronBuilder,
  describeCron,
  DiffViewer,
  FilterExpressionBuilder,
  GanttTimeline,
  HoverCard,
  JsonViewer,
  KeyValueEditor,
  MarkdownRenderer,
  MonarchProvider,
  TreeView,
  WorkflowCanvas,
  WorkspaceSwitcher,
} from '../src/index.js';

afterEach(() => {
  cleanup();
});

describe('@monarch/react v0.3 Modules — Shell, Editors & Workflow', () => {
  it('supports AppShell, CollapsibleSidebar, WorkspaceSwitcher, TreeView, ContextMenu, and HoverCard with 0 axe violations', async () => {
    const user = userEvent.setup();
    const onSelectNode = vi.fn();
    const onAction = vi.fn();

    const { container } = render(
      <MonarchProvider>
        <main>
          <AppShell
            header={
              <WorkspaceSwitcher
                workspaces={[
                  { id: 'prod', name: 'Production', plan: 'Enterprise' },
                  { id: 'staging', name: 'Staging', plan: 'Dev' },
                ]}
                value="prod"
                onValueChange={vi.fn()}
              />
            }
            sidebar={
              <CollapsibleSidebar
                items={[
                  { id: 'overview', label: 'Overview', badge: 'Live' },
                  { id: 'nodes', label: 'Nodes' },
                ]}
                activeId="overview"
                onSelect={vi.fn()}
              />
            }
          >
            <TreeView
              defaultExpandedIds={['src']}
              onSelect={onSelectNode}
              nodes={[
                {
                  id: 'src',
                  label: 'src',
                  kind: 'folder',
                  children: [{ id: 'app', label: 'app.tsx', kind: 'file', meta: '2.4 KB' }],
                },
              ]}
            />
            <ContextMenu items={[{ id: 'copy', label: 'Copy Node ID', onSelect: onAction }]}>
              <div>Right-click target</div>
            </ContextMenu>
            <HoverCard trigger={<button type="button">Inspect</button>} content="Cluster healthy" />
          </AppShell>
        </main>
      </MonarchProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeTruthy();

    await user.click(screen.getByText('app.tsx'));
    expect(onSelectNode).toHaveBeenCalledWith(expect.objectContaining({ id: 'app' }));

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it('supports DiffViewer, JsonViewer, KeyValueEditor, CronBuilder, and safe MarkdownRenderer with XSS rejection', async () => {
    const user = userEvent.setup();
    const diff = computeLineDiff('const a = 1;\nconst b = 2;', 'const a = 1;\nconst b = 3;');
    expect(diff.some((d) => d.kind === 'removed')).toBe(true);
    expect(diff.some((d) => d.kind === 'added')).toBe(true);
    expect(describeCron('0 9 * * 1-5')).toBe('Weekdays at 09:00');

    const onPairsChange = vi.fn();
    const { container } = render(
      <MonarchProvider>
        <main>
          <DiffViewer
            filename="theme.ts"
            before={'const mode = "dark";\nconst scale = 1;'}
            after={'const mode = "dark";\nconst scale = 1.14;'}
          />
          <JsonViewer data={{ version: 1, active: true, region: 'us-east1' }} />
          <KeyValueEditor
            pairs={[{ id: '1', key: 'API_KEY', value: 'secret-val', secret: true }]}
            onChange={onPairsChange}
          />
          <CronBuilder value="0 9 * * 1-5" onValueChange={vi.fn()} />
          <MarkdownRenderer
            content={
              '## Release Notes\n- **Safe** [Monarch](https://mnrch-theme.cloud.run)\n- Blocked [XSS](javascript:alert(1))'
            }
          />
        </main>
      </MonarchProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Split' }));
    await user.click(screen.getByRole('button', { name: 'Add Variable' }));
    expect(onPairsChange).toHaveBeenCalled();

    // Verify javascript: link was neutralized (not rendered as <a>)
    expect(container.querySelector('a[href^="javascript:"]')).toBeNull();
    expect(container.querySelector('a[href="https://mnrch-theme.cloud.run"]')).toBeTruthy();

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it('supports WorkflowCanvas, FilterExpressionBuilder, GanttTimeline, and CalendarScheduler with 0 axe violations', async () => {
    const user = userEvent.setup();
    const onSelectNode = vi.fn();
    const onSelectEvent = vi.fn();
    const onFilterChange = vi.fn();

    const { container } = render(
      <MonarchProvider>
        <main>
          <WorkflowCanvas
            nodes={[
              { id: 'n1', label: 'Ingest', kind: 'source', status: 'success', x: 20, y: 40 },
              { id: 'n2', label: 'Transform', kind: 'job', status: 'running', x: 220, y: 40 },
            ]}
            edges={[{ id: 'e1', from: 'n1', to: 'n2' }]}
            onSelectNode={onSelectNode}
          />
          <FilterExpressionBuilder
            fields={[
              { id: 'region', label: 'Region' },
              { id: 'status', label: 'Status' },
            ]}
            value={{
              combinator: 'AND',
              rules: [{ id: 'r1', field: 'region', operator: 'eq', value: 'us-east1' }],
            }}
            onChange={onFilterChange}
          />
          <GanttTimeline
            tasks={[
              {
                id: 't1',
                title: 'Registry Validation',
                owner: 'Platform',
                startDay: 2,
                durationDays: 10,
                progress: 100,
                tone: 'success',
              },
            ]}
          />
          <CalendarScheduler
            monthLabel="December 2026"
            dates={['2026-12-17', '2026-12-18']}
            events={[
              {
                id: 'ev1',
                date: '2026-12-17',
                time: '09:00',
                title: 'v0.2.0 Release Cut',
                category: 'Release',
                tone: 'success',
              },
            ]}
            onSelectEvent={onSelectEvent}
          />
        </main>
      </MonarchProvider>,
    );

    await user.click(screen.getByRole('button', { name: /Transform/i }));
    expect(onSelectNode).toHaveBeenCalledWith(expect.objectContaining({ id: 'n2' }));

    await user.click(screen.getByRole('button', { name: /Match OR/i }));
    expect(onFilterChange).toHaveBeenCalledWith(expect.objectContaining({ combinator: 'OR' }));

    await user.click(screen.getByRole('button', { name: /v0.2.0 Release Cut/i }));
    expect(onSelectEvent).toHaveBeenCalledWith(expect.objectContaining({ id: 'ev1' }));

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
