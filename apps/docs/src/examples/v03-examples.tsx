import { Activity, Layers, Shield } from 'lucide-react';
import { useState } from 'react';

import {
  AppShell,
  Badge,
  Button,
  CalendarScheduler,
  CollapsibleSidebar,
  ContextMenu,
  CronBuilder,
  DiffViewer,
  FilterExpressionBuilder,
  GanttTimeline,
  HoverCard,
  JsonViewer,
  KeyValueEditor,
  MarkdownRenderer,
  TreeView,
  WorkflowCanvas,
  WorkspaceSwitcher,
  type FilterExpressionGroup,
  type KeyValuePair,
} from '@monarch/react';

import { ComponentPreview } from '@/components/docs/ComponentPreview';
import type { EnterpriseComponentDocSpec } from '@/examples/enterprise-component-examples';

function ShellShowcase() {
  const [workspace, setWorkspace] = useState('prod');
  const [activeNav, setActiveNav] = useState('overview');
  const [selectedFile, setSelectedFile] = useState('blocks.tsx');
  const [contextLog, setContextLog] = useState('Right-click or press Shift+F10 on the panel');

  return (
    <ComponentPreview
      title="AppShell, CollapsibleSidebar, WorkspaceSwitcher, TreeView, ContextMenu & HoverCard"
      filename="ShellShowcase.tsx"
      code={`import { AppShell, CollapsibleSidebar, WorkspaceSwitcher, TreeView, ContextMenu, HoverCard } from '@monarch/react/shell';

<AppShell
  header={<WorkspaceSwitcher workspaces={workspaces} value={ws} onValueChange={setWs} />}
  sidebar={<CollapsibleSidebar items={navItems} activeId={active} onSelect={setActive} />}
>
  <TreeView nodes={files} selectedId={selected} onSelect={(n) => setSelected(n.id)} />
</AppShell>`}
    >
      <div className="flex w-full flex-col gap-5">
        <AppShell
          header={
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <div className="w-56">
                <WorkspaceSwitcher
                  workspaces={[
                    { id: 'prod', name: 'Monarch Prod', plan: 'Enterprise' },
                    { id: 'staging', name: 'Monarch Staging', plan: 'Team' },
                  ]}
                  value={workspace}
                  onValueChange={setWorkspace}
                />
              </div>
              <HoverCard
                trigger={
                  <Button size="sm" variant="outline">
                    Hover or Focus Operator Card
                  </Button>
                }
                content={
                  <div className="flex flex-col gap-1">
                    <strong>Alya Pratama</strong>
                    <span className="text-[var(--mc-muted-foreground)]">
                      Principal Platform SRE · Active in {workspace}
                    </span>
                  </div>
                }
              />
            </div>
          }
          sidebar={
            <CollapsibleSidebar
              items={[
                { id: 'overview', label: 'Overview', icon: <Activity size={14} />, badge: 'Live' },
                { id: 'modules', label: 'Modules', icon: <Layers size={14} />, badge: '25' },
                { id: 'security', label: 'RBAC', icon: <Shield size={14} /> },
              ]}
              activeId={activeNav}
              onSelect={setActiveNav}
            />
          }
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[var(--mc-primary)]">
                Workspace: {workspace} / Section: {activeNav} / File: {selectedFile}
              </span>
            </div>

            <TreeView
              defaultExpandedIds={['packages', 'react']}
              selectedId={selectedFile}
              onSelect={(node) => {
                setSelectedFile(node.id);
              }}
              nodes={[
                {
                  id: 'packages',
                  label: 'packages',
                  kind: 'folder',
                  children: [
                    {
                      id: 'react',
                      label: 'react/src/components',
                      kind: 'folder',
                      children: [
                        { id: 'blocks.tsx', label: 'blocks.tsx', kind: 'file', meta: '25 KB' },
                        { id: 'shell.tsx', label: 'shell.tsx', kind: 'file', meta: '11 KB' },
                        { id: 'workflow.tsx', label: 'workflow.tsx', kind: 'file', meta: '14 KB' },
                      ],
                    },
                  ],
                },
              ]}
            />

            <ContextMenu
              items={[
                {
                  id: 'inspect',
                  label: 'Inspect Metadata',
                  shortcut: '⌘I',
                  onSelect: () => {
                    setContextLog('Action: Inspect Metadata');
                  },
                },
                {
                  id: 'copy',
                  label: 'Copy Resource Path',
                  shortcut: '⌘C',
                  onSelect: () => {
                    setContextLog('Action: Copy Resource Path');
                  },
                },
                {
                  id: 'purge',
                  label: 'Purge Cache',
                  destructive: true,
                  onSelect: () => {
                    setContextLog('Action: Purge Cache');
                  },
                },
              ]}
            >
              <div className="rounded-[var(--mc-radius-xs)] border border-dashed border-[var(--mc-border)] bg-[var(--mc-surface)] p-4 text-xs text-[var(--mc-muted-foreground)]">
                <strong className="text-[var(--mc-foreground)]">ContextMenu Target:</strong>{' '}
                {contextLog}
              </div>
            </ContextMenu>
          </div>
        </AppShell>
      </div>
    </ComponentPreview>
  );
}

function EditorsShowcase() {
  const [pairs, setPairs] = useState<readonly KeyValuePair[]>([
    { id: 'kv-1', key: 'MONARCH_REGION', value: 'us-east1', secret: false },
    { id: 'kv-2', key: 'API_SIGNING_SECRET', value: 'demo-placeholder-not-real', secret: true },
  ]);
  const [cron, setCron] = useState('0 9 * * 1-5');

  return (
    <ComponentPreview
      title="DiffViewer, JsonViewer, KeyValueEditor, CronBuilder & Safe MarkdownRenderer"
      filename="EditorsShowcase.tsx"
      code={`import { DiffViewer, JsonViewer, KeyValueEditor, CronBuilder, MarkdownRenderer } from '@monarch/react/editors';

<DiffViewer filename="theme.ts" before={oldSource} after={newSource} />
<JsonViewer data={payload} />
<KeyValueEditor pairs={pairs} onChange={setPairs} />
<CronBuilder value={cron} onValueChange={setCron} />
<MarkdownRenderer content={releaseMarkdown} />`}
    >
      <div className="flex w-full flex-col gap-5">
        <DiffViewer
          filename="packages/core/src/theme.ts"
          before={`export const DEFAULT_DENSITY = 'comfortable';\nexport const MAX_CHUNKS = 100;\nexport const SHIKI_MODE = 'bundle/web';`}
          after={`export const DEFAULT_DENSITY = 'comfortable';\nexport const MAX_CHUNKS = 22;\nexport const SHIKI_MODE = 'core+js-engine';`}
        />

        <JsonViewer
          rootLabel="monarchRegistry"
          data={{
            namespace: '@monarch',
            version: '0.2.0',
            items: 25,
            features: { wcagAA: true, customScrollbars: true, wasmRequired: false },
          }}
        />

        <KeyValueEditor pairs={pairs} onChange={setPairs} />

        <CronBuilder value={cron} onValueChange={setCron} />

        <div className="rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] p-4">
          <MarkdownRenderer
            content={`### Safe Markdown Output\n- Renders **bold**, \`inline code\`, and validated [https links](https://mnrch-theme.cloud.run).\n- Automatically neutralizes [unsafe protocols](javascript:alert(1)) with zero \`dangerouslySetInnerHTML\`.\n> Built for AI chat transcripts, release notes, and incident postmortems.`}
          />
        </div>
      </div>
    </ComponentPreview>
  );
}

function WorkflowShowcase() {
  const [filterGroup, setFilterGroup] = useState<FilterExpressionGroup>({
    combinator: 'AND',
    rules: [
      { id: 'r1', field: 'region', operator: 'eq', value: 'us-east1' },
      { id: 'r2', field: 'latency_ms', operator: 'lt', value: '50' },
    ],
  });
  const [selectedEventTitle, setSelectedEventTitle] = useState<string>('None');

  return (
    <ComponentPreview
      title="WorkflowCanvas (DAG), FilterExpressionBuilder, GanttTimeline & CalendarScheduler"
      filename="WorkflowShowcase.tsx"
      code={`import { WorkflowCanvas, FilterExpressionBuilder, GanttTimeline, CalendarScheduler } from '@monarch/react/workflow';

<WorkflowCanvas nodes={nodes} edges={edges} />
<FilterExpressionBuilder fields={fields} value={group} onChange={setGroup} />
<GanttTimeline tasks={roadmapTasks} totalDays={30} />
<CalendarScheduler monthLabel="December 2026" dates={dates} events={events} />`}
    >
      <div className="flex w-full flex-col gap-5">
        <WorkflowCanvas
          nodes={[
            {
              id: 'ingest',
              label: 'Kafka Ingest',
              kind: 'source',
              status: 'success',
              x: 20,
              y: 80,
              meta: '14.2k msg/s',
            },
            {
              id: 'validate',
              label: 'Schema Guard',
              kind: 'transform',
              status: 'success',
              x: 220,
              y: 25,
              meta: '0.00% dropped',
            },
            {
              id: 'enrich',
              label: 'Geo Enricher',
              kind: 'transform',
              status: 'running',
              x: 220,
              y: 135,
              meta: 'P95 11ms',
            },
            {
              id: 'warehouse',
              label: 'BigQuery Sink',
              kind: 'sink',
              status: 'idle',
              x: 440,
              y: 80,
              meta: 'Partitioned daily',
            },
          ]}
          edges={[
            { id: 'e1', from: 'ingest', to: 'validate' },
            { id: 'e2', from: 'ingest', to: 'enrich' },
            { id: 'e3', from: 'validate', to: 'warehouse' },
            { id: 'e4', from: 'enrich', to: 'warehouse' },
          ]}
        />

        <FilterExpressionBuilder
          fields={[
            { id: 'region', label: 'Region' },
            { id: 'status', label: 'Status' },
            { id: 'latency_ms', label: 'Latency (ms)' },
          ]}
          value={filterGroup}
          onChange={setFilterGroup}
        />

        <GanttTimeline
          totalDays={30}
          tasks={[
            {
              id: 'g1',
              title: 'Design Tokens & Theme Engine',
              owner: 'Core Systems',
              startDay: 0,
              durationDays: 10,
              progress: 100,
              tone: 'success',
            },
            {
              id: 'g2',
              title: 'Enterprise DataTable & Charts',
              owner: 'Data UI',
              startDay: 8,
              durationDays: 12,
              progress: 100,
              tone: 'info',
            },
            {
              id: 'g3',
              title: 'v0.2.0 Release & Verification',
              owner: 'Platform DX',
              startDay: 18,
              durationDays: 10,
              progress: 90,
              tone: 'warning',
            },
          ]}
        />

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--mc-muted-foreground)]">Calendar Event Callback</span>
            <Badge variant="primary" size="sm">
              Selected: {selectedEventTitle}
            </Badge>
          </div>
          <CalendarScheduler
            monthLabel="December 2026"
            dates={['2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21']}
            events={[
              {
                id: 'ev1',
                date: '2026-12-17',
                time: '09:00',
                title: 'v0.2.0 Registry & Tarball Verification',
                category: 'Release',
                tone: 'success',
              },
              {
                id: 'ev2',
                date: '2026-12-17',
                time: '14:30',
                title: 'WCAG 2.2 AA Contrast & Keyboard Sign-Off',
                category: 'Accessibility',
                tone: 'info',
              },
              {
                id: 'ev3',
                date: '2026-12-18',
                time: '11:00',
                title: 'Cloud Run Multi-Region Failover Drill',
                category: 'SRE',
                tone: 'warning',
              },
            ]}
            onSelectEvent={(evt) => {
              setSelectedEventTitle(evt.title);
            }}
          />
        </div>
      </div>
    </ComponentPreview>
  );
}

export const V03_COMPONENT_DOCS: Readonly<Record<string, EnterpriseComponentDocSpec>> = {
  shell: {
    slug: 'shell',
    name: 'App Shell, Sidebar, TreeView & Menus',
    category: 'Navigation',
    status: 'stable',
    version: '0.2.0',
    description:
      'Enterprise navigation shell primitives behind tree-shakeable @monarch/react/shell: AppShell, CollapsibleSidebar, WorkspaceSwitcher, TreeView, ContextMenu, and HoverCard.',
    renderInteractiveHero: () => <ShellShowcase />,
    usageCode: `import { AppShell, CollapsibleSidebar, WorkspaceSwitcher, TreeView } from '@monarch/react/shell';`,
    propsTable: [
      {
        component: 'WorkspaceSwitcher',
        prop: 'workspaces',
        type: 'readonly WorkspaceOption[]',
        defaultValue: 'required',
        description: 'Available tenant workspaces rendered via Monarch Select.',
      },
      {
        component: 'CollapsibleSidebar',
        prop: 'collapsed',
        type: 'boolean',
        defaultValue: 'uncontrolled',
        description: 'Controls collapsed rail state with aria-expanded toggle.',
      },
      {
        component: 'TreeView',
        prop: 'nodes',
        type: 'readonly TreeNodeItem[]',
        defaultValue: 'required',
        description: 'Recursive tree nodes supporting ArrowLeft/ArrowRight expand/collapse.',
      },
      {
        component: 'ContextMenu',
        prop: 'items',
        type: 'readonly ContextMenuItemDef[]',
        defaultValue: 'required',
        description: 'Right-click & Shift+F10 accessible menu items.',
      },
    ],
    accessibility: [
      'TreeView implements WAI-ARIA role="tree", role="treeitem", role="group", aria-expanded, and ArrowLeft/ArrowRight keyboard expansion.',
      'ContextMenu supports Shift+F10 / ContextMenu key, Escape dismissal, and outside-click close.',
      'HoverCard opens on both pointer hover and keyboard focus.',
    ],
    customization: {
      summary: 'Override shell sidebar width, surface, and focus ring tokens with CSS variables.',
      tokens: ['--mc-surface', '--mc-border', '--mc-primary', '--mc-popover'],
      filename: 'shell-tokens.css',
      language: 'css',
      code: `[data-slot='shell-sidebar'] {\n  width: 15rem;\n  background-color: var(--mc-surface);\n}`,
    },
    related: [
      { slug: 'navigation', name: 'Breadcrumb, Pagination & Stepper' },
      { slug: 'command', name: 'Command, Drawer & Tooltip' },
      { slug: 'enterprise', name: 'Enterprise Suite' },
    ],
  },
  editors: {
    slug: 'editors',
    name: 'Code Diff, JSON, Key-Value & Cron Editors',
    category: 'Data Display',
    status: 'stable',
    version: '0.2.0',
    description:
      'Zero-bloat developer & DevOps editors behind @monarch/react/editors: unified/split DiffViewer, searchable JsonViewer, masked KeyValueEditor, CronBuilder, and zero-XSS MarkdownRenderer.',
    renderInteractiveHero: () => <EditorsShowcase />,
    usageCode: `import { DiffViewer, JsonViewer, KeyValueEditor, CronBuilder, MarkdownRenderer } from '@monarch/react/editors';`,
    propsTable: [
      {
        component: 'DiffViewer',
        prop: 'defaultMode',
        type: "'unified' | 'split'",
        defaultValue: "'unified'",
        description: 'Switches between unified and side-by-side line diff views.',
      },
      {
        component: 'JsonViewer',
        prop: 'defaultExpandedDepth',
        type: 'number',
        defaultValue: '2',
        description: 'Controls initial expanded object depth with live search highlighting.',
      },
      {
        component: 'KeyValueEditor',
        prop: 'pairs',
        type: 'readonly KeyValuePair[]',
        defaultValue: 'required',
        description: 'Editable rows with per-row secret masking toggle.',
      },
      {
        component: 'MarkdownRenderer',
        prop: 'content',
        type: 'string',
        defaultValue: 'required',
        description: 'Rendered safely as React nodes without dangerouslySetInnerHTML.',
      },
    ],
    accessibility: [
      'MarkdownRenderer rejects javascript: and data: URLs and never injects raw HTML.',
      'KeyValueEditor secret reveal toggles provide descriptive aria-label announcements.',
      'CronBuilder validates 5-field syntax and surfaces human-readable schedule descriptions.',
    ],
    customization: {
      summary: 'Tune added/removed diff colors and JSON syntax hues through semantic tokens.',
      tokens: ['--mc-success', '--mc-destructive', '--mc-primary', '--mc-warning', '--mc-accent'],
      filename: 'editors-tokens.css',
      language: 'css',
      code: `[data-slot='diff-row'][data-kind='added'] {\n  color: var(--mc-success);\n}`,
    },
    related: [
      { slug: 'enterprise', name: 'Enterprise Suite' },
      { slug: 'data-table', name: 'Table & Enterprise DataTable' },
      { slug: 'typography', name: 'Typography' },
    ],
  },
  workflow: {
    slug: 'workflow',
    name: 'Workflow DAG, Filter Builder, Gantt & Scheduler',
    category: 'Monarch Signature',
    status: 'stable',
    version: '0.2.0',
    description:
      'Interactive WorkflowCanvas (DAG) with zoom/inspector, composable AND/OR FilterExpressionBuilder, GanttTimeline, and CalendarScheduler behind @monarch/react/workflow.',
    renderInteractiveHero: () => <WorkflowShowcase />,
    usageCode: `import { WorkflowCanvas, FilterExpressionBuilder, GanttTimeline, CalendarScheduler } from '@monarch/react/workflow';`,
    propsTable: [
      {
        component: 'WorkflowCanvas',
        prop: 'nodes / edges',
        type: 'readonly WorkflowNodeDef[] / WorkflowEdgeDef[]',
        defaultValue: 'required',
        description: 'Directed acyclic graph nodes and smooth SVG bezier connectors.',
      },
      {
        component: 'FilterExpressionBuilder',
        prop: 'value',
        type: 'FilterExpressionGroup',
        defaultValue: 'required',
        description: 'Controlled AND/OR combinator and typed filter rules.',
      },
      {
        component: 'GanttTimeline',
        prop: 'tasks',
        type: 'readonly GanttTaskItem[]',
        defaultValue: 'required',
        description: 'Project milestones with start day, duration, and completion percentage.',
      },
      {
        component: 'CalendarScheduler',
        prop: 'events',
        type: 'readonly ScheduledEventItem[]',
        defaultValue: 'required',
        description: 'Date-indexed schedule events with keyboard-selectable day strip.',
      },
    ],
    accessibility: [
      'Every WorkflowCanvas node is a native focusable button with aria-pressed and a live role="status" inspector readout.',
      'FilterExpressionBuilder composes accessible Monarch Select and Input primitives with zero raw native controls.',
      'CalendarScheduler implements role="listbox" and role="option" with aria-selected state.',
    ],
    customization: {
      summary: 'Customize DAG connector strokes, active node rings, and Gantt bar progress fills.',
      tokens: ['--mc-primary', '--mc-border', '--mc-surface', '--mc-background'],
      filename: 'workflow-tokens.css',
      language: 'css',
      code: `[data-slot='workflow-node'][data-selected='true'] {\n  border-color: var(--mc-primary);\n}`,
    },
    related: [
      { slug: 'enterprise', name: 'Enterprise Suite' },
      { slug: 'charts', name: 'Charts & Data Visualization' },
      { slug: 'data-table', name: 'Table & Enterprise DataTable' },
    ],
  },
};
