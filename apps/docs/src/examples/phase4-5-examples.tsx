import { useState } from 'react';

import {
  BarChart,
  ChartContainer,
  ChatInterface,
  Combobox,
  DatePicker,
  DonutChart,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  FileUpload,
  GaugeChart,
  KanbanBoard,
  LineChart,
  NumberInput,
  OtpInput,
  PermissionMatrix,
  Sparkline,
  Stack,
  TagInput,
  TerminalViewer,
  Timeline,
  type ChatMessageItem,
  type KanbanCardItem,
} from '@monarch/react';

import { ComponentPreview } from '@/components/docs/ComponentPreview';
import type { EnterpriseComponentDocSpec } from '@/examples/enterprise-component-examples';

function ChartsShowcase() {
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const series = [
    { id: 'requests', label: 'API Requests (k)', values: [142, 168, 195, 224, 210, 265] },
    { id: 'cached', label: 'Edge Cached (k)', values: [96, 118, 140, 172, 165, 214] },
  ];

  return (
    <ComponentPreview
      title="Charts & Data Visualization"
      filename="ChartsShowcase.tsx"
      code={`<ChartContainer title="Traffic Telemetry" labels={labels} series={series}>
  <LineChart labels={labels} series={series} threshold={{ value: 220, label: 'SLA Target' }} />
</ChartContainer>`}
    >
      <div className="flex w-full flex-col gap-5">
        <ChartContainer
          title="Traffic Telemetry"
          subtitle="Toggle Table mode for WCAG screen reader & CSV export"
          labels={labels}
          series={series}
        >
          <LineChart labels={labels} series={series} threshold={{ value: 220, label: 'Target' }} />
        </ChartContainer>

        <div className="grid gap-4 md:grid-cols-2">
          <ChartContainer
            title="Regional Throughput"
            labels={['US', 'EU', 'APAC']}
            series={[{ id: 'q', label: 'QPS', values: [420, 310, 290] }]}
          >
            <BarChart
              labels={['US', 'EU', 'APAC']}
              series={[{ id: 'q', label: 'QPS', values: [420, 310, 290] }]}
            />
          </ChartContainer>
          <div className="flex flex-col justify-between gap-4 rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] p-4">
            <DonutChart
              size={140}
              centerLabel="Allocation"
              centerValue="100%"
              segments={[
                { id: 'compute', label: 'Compute', value: 52 },
                { id: 'storage', label: 'Storage', value: 28 },
                { id: 'network', label: 'Network', value: 20 },
              ]}
            />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--mc-border)] pt-3">
              <GaugeChart value={68} label="Cluster Load" />
              <div className="flex flex-col gap-1 text-xs">
                <span className="text-[var(--mc-muted-foreground)]">7d Latency Trend</span>
                <Sparkline values={[42, 39, 44, 36, 31, 28, 24]} label="7d latency" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </ComponentPreview>
  );
}

function AdvancedFormsShowcase() {
  const [regions, setRegions] = useState<readonly string[]>(['us-east1']);
  const [tags, setTags] = useState<readonly string[]>(['enterprise', 'v2']);
  const [budget, setBudget] = useState(1500000);
  const [otp, setOtp] = useState('42');
  const [date, setDate] = useState('2026-12-17');
  const [lastAction, setLastAction] = useState('None');

  return (
    <ComponentPreview
      title="Advanced Forms & Dropdown Menu"
      filename="AdvancedFormsShowcase.tsx"
      code={`<Combobox multiple creatable options={regionOptions} value={regions} onValueChange={setRegions} />
<NumberInput value={budget} onValueChange={setBudget} step={100000} locale="id-ID" currency="IDR" />
<OtpInput length={6} value={otp} onValueChange={setOtp} />
<DatePicker value={date} onValueChange={setDate} />`}
    >
      <div className="grid w-full gap-4 md:grid-cols-2">
        <Stack gap="sm">
          <span className="text-xs font-semibold text-[var(--mc-muted-foreground)]">
            Searchable Multi-Select Combobox (Creatable)
          </span>
          <Combobox
            aria-label="Cloud Regions"
            multiple
            creatable
            value={regions}
            onValueChange={setRegions}
            options={[
              { value: 'us-east1', label: 'us-east1 (South Carolina)' },
              { value: 'asia-southeast1', label: 'asia-southeast1 (Singapore)' },
              { value: 'europe-west1', label: 'europe-west1 (Belgium)' },
            ]}
          />

          <span className="text-xs font-semibold text-[var(--mc-muted-foreground)]">Tag Input</span>
          <TagInput aria-label="Release tags" value={tags} onValueChange={setTags} />

          <span className="text-xs font-semibold text-[var(--mc-muted-foreground)]">
            Locale Currency NumberInput (id-ID / IDR)
          </span>
          <NumberInput
            aria-label="Monthly Budget"
            value={budget}
            onValueChange={setBudget}
            min={0}
            step={250000}
            locale="id-ID"
            currency="IDR"
          />
        </Stack>

        <Stack gap="sm">
          <span className="text-xs font-semibold text-[var(--mc-muted-foreground)]">
            OTP Verification Code
          </span>
          <OtpInput length={6} value={otp} onValueChange={setOtp} />

          <span className="text-xs font-semibold text-[var(--mc-muted-foreground)]">
            Date Picker &amp; Action Menu (Last: {lastAction})
          </span>
          <div className="flex flex-wrap items-start gap-2">
            <div className="min-w-[12rem] flex-1">
              <DatePicker value={date} onValueChange={setDate} />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger className="mc-btn mc-btn--outline mc-btn--sm">
                Actions
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem
                  shortcut="⌘S"
                  onClick={() => {
                    setLastAction('Save Draft');
                  }}
                >
                  Save Draft
                </DropdownMenuItem>
                <DropdownMenuItem
                  shortcut="⌘D"
                  onClick={() => {
                    setLastAction('Duplicate');
                  }}
                >
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  destructive
                  onClick={() => {
                    setLastAction('Archive');
                  }}
                >
                  Archive
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <FileUpload accept={['.json', '.csv', '.png']} maxSizeBytes={5 * 1024 * 1024} />
        </Stack>
      </div>
    </ComponentPreview>
  );
}

function EnterpriseSuiteShowcase() {
  const [cards, setCards] = useState<readonly KanbanCardItem[]>([
    {
      id: 'k1',
      columnId: 'todo',
      title: 'Audit RBAC scopes',
      description: 'Verify least-privilege grants.',
      priority: 'high',
    },
    {
      id: 'k2',
      columnId: 'in-progress',
      title: 'Virtualize 100k Grid',
      description: 'Windowed row slice engine.',
      priority: 'urgent',
    },
    {
      id: 'k3',
      columnId: 'done',
      title: 'WCAG Contrast Checks',
      description: 'Live AAA badges shipped.',
      priority: 'low',
    },
  ]);

  const [grants, setGrants] = useState<Record<string, readonly string[]>>({
    admin: ['deploy', 'billing', 'audit'],
    operator: ['deploy', 'audit'],
    viewer: ['audit'],
  });

  const [messages, setMessages] = useState<readonly ChatMessageItem[]>([
    {
      id: 'm1',
      role: 'user',
      content: 'Summarize Cloud Run deployment health in us-east1.',
    },
    {
      id: 'm2',
      role: 'assistant',
      content:
        'Service monarch-theme is healthy on revision 00003 with 0 console errors and 24 ms P95 latency.',
      toolCalls: [
        { id: 't1', name: 'describeService', status: 'completed', summary: 'Ready: True' },
      ],
      citations: ['us-east1', 'monarch-theme'],
    },
  ]);

  return (
    <ComponentPreview
      title="Enterprise Kanban, RBAC, DevOps Logs, Timeline & AI Chat"
      filename="EnterpriseSuiteShowcase.tsx"
      code={`<KanbanBoard columns={columns} cards={cards} onCardMove={handleMove} />
<PermissionMatrix roles={roles} permissions={permissions} grants={grants} onToggleGrant={handleToggle} />
<TerminalViewer logs={logs} />
<ChatInterface messages={messages} onSend={handleSend} tokenUsage={{ used: 2450, limit: 16000 }} />`}
    >
      <div className="flex w-full flex-col gap-6">
        <KanbanBoard
          columns={[
            { id: 'todo', title: 'Queued', limit: 3 },
            { id: 'in-progress', title: 'In Progress', limit: 2 },
            { id: 'done', title: 'Completed' },
          ]}
          cards={cards}
          onCardMove={(cardId, targetColumnId) => {
            setCards((prev) =>
              prev.map((c) => (c.id === cardId ? { ...c, columnId: targetColumnId } : c)),
            );
          }}
        />

        <div className="grid gap-4 lg:grid-cols-2">
          <PermissionMatrix
            roles={[
              { id: 'admin', name: 'Admin' },
              { id: 'operator', name: 'Operator' },
              { id: 'viewer', name: 'Viewer' },
            ]}
            permissions={[
              { id: 'deploy', label: 'Deploy Services', scope: 'run.services.update' },
              { id: 'billing', label: 'Manage Billing', scope: 'billing.accounts.admin' },
              { id: 'audit', label: 'Read Audit Logs', scope: 'logging.logEntries.list' },
            ]}
            grants={grants}
            onToggleGrant={(roleId, permId, next) => {
              setGrants((prev) => {
                const current = prev[roleId] ?? [];
                return {
                  ...prev,
                  [roleId]: next ? [...current, permId] : current.filter((item) => item !== permId),
                };
              });
            }}
          />

          <div className="rounded-[var(--mc-radius)] border border-[var(--mc-border)] bg-[var(--mc-surface)] p-4">
            <Timeline
              items={[
                {
                  id: '1',
                  title: 'Revision 00003 Live',
                  description: '100% traffic shifted cleanly.',
                  timestamp: '2m ago',
                  actor: 'Cloud Run',
                  tone: 'success',
                },
                {
                  id: '2',
                  title: 'Custom Domain Mapped',
                  description: 'mnrch-theme.cloud.run active.',
                  timestamp: '18m ago',
                  actor: 'Platform CLI',
                  tone: 'primary',
                },
                {
                  id: '3',
                  title: 'Registry Validated',
                  description: '21 items verified with 0 drift.',
                  timestamp: '25m ago',
                  actor: 'CI Gate',
                  tone: 'default',
                },
              ]}
            />
          </div>
        </div>

        <TerminalViewer
          title="monarch-theme · us-east1"
          logs={[
            {
              id: '1',
              timestamp: '08:17:01',
              level: 'info',
              source: 'http',
              message: 'GET /components 200 (11ms)',
            },
            {
              id: '2',
              timestamp: '08:17:04',
              level: 'warn',
              source: 'cache',
              message: 'Stale-while-revalidate refresh triggered',
            },
            {
              id: '3',
              timestamp: '08:17:09',
              level: 'info',
              source: 'registry',
              message: 'Served /r/charts.json (200 OK)',
            },
          ]}
        />

        <ChatInterface
          headerSlot={
            <strong className="text-xs uppercase tracking-wider">Monarch Ops Copilot</strong>
          }
          tokenUsage={{ used: 2450, limit: 16000 }}
          messages={messages}
          onSend={(prompt) => {
            setMessages((prev) => [
              ...prev,
              { id: `u-${String(prev.length)}`, role: 'user', content: prompt },
              {
                id: `a-${String(prev.length)}`,
                role: 'assistant',
                content: `Acknowledged "${prompt}". All 21 registry items and automated gates are green.`,
                citations: ['checkpoint'],
              },
            ]);
          }}
        />
      </div>
    </ComponentPreview>
  );
}

export const PHASE4_5_COMPONENT_DOCS: Readonly<Record<string, EnterpriseComponentDocSpec>> = {
  charts: {
    slug: 'charts',
    name: 'Charts & Data Visualization',
    category: 'Data Display',
    status: 'stable',
    version: '0.1.0',
    description:
      'Token-integrated ChartContainer, LineChart, AreaChart, BarChart, DonutChart, Sparkline, and GaugeChart with WCAG accessible data table toggle and CSV export.',
    renderInteractiveHero: () => <ChartsShowcase />,
    usageCode: `import { ChartContainer, LineChart } from '@monarch/react/charts';`,
    propsTable: [
      {
        component: 'ChartContainer',
        prop: 'enableTableToggle',
        type: 'boolean',
        defaultValue: 'true',
        description: 'Switches between SVG chart and accessible HTML <table>.',
      },
      {
        component: 'LineChart',
        prop: 'threshold',
        type: '{ value: number; label?: string }',
        defaultValue: 'undefined',
        description: 'Draws a semantic warning threshold reference line.',
      },
      {
        component: 'BarChart',
        prop: 'stacked',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Stacks multiple series vertically.',
      },
      {
        component: 'GaugeChart',
        prop: 'value',
        type: 'number',
        defaultValue: 'required',
        description: 'Meter value with automatic green/amber/red thresholds.',
      },
    ],
    accessibility: [
      'ChartContainer includes a one-click Table toggle exposing full numeric data in semantic <table> markup.',
      'GaugeChart exposes role="meter" with aria-valuemin, aria-valuemax, and aria-valuenow.',
      'Series colors pull exclusively from --mc-chart-1..8 tokens tuned for Dark and Light contrast.',
    ],
    customization: {
      summary: 'Override chart palette series colors via --mc-chart-1 through --mc-chart-8.',
      tokens: ['--mc-chart-1', '--mc-chart-2', '--mc-chart-3', '--mc-chart-4', '--mc-chart-5'],
      code: `:root {\n  --mc-chart-1: #5fd0ff;\n  --mc-chart-2: #818cf8;\n}`,
      language: 'css',
      filename: 'chart-tokens.css',
    },
    related: [
      { slug: 'data-table', name: 'DataTable' },
      { slug: 'card', name: 'Card & StatCard' },
    ],
  },
  'advanced-forms': {
    slug: 'advanced-forms',
    name: 'Advanced Forms & Menus',
    category: 'Forms',
    status: 'stable',
    version: '0.1.0',
    description:
      'Searchable/creatable Combobox, TagInput, locale-aware NumberInput (Intl currency), OtpInput, DatePicker, validated FileUpload dropzone, and DropdownMenu.',
    renderInteractiveHero: () => <AdvancedFormsShowcase />,
    usageCode: `import { Combobox, DatePicker, DropdownMenu, FileUpload, NumberInput, OtpInput, TagInput } from '@monarch/react/forms';`,
    propsTable: [
      {
        component: 'Combobox',
        prop: 'multiple / creatable',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Enables multi-tag selection and inline option creation.',
      },
      {
        component: 'NumberInput',
        prop: 'locale / currency',
        type: 'string',
        defaultValue: "'en-US'",
        description: 'Formats live preview via Intl.NumberFormat (e.g. id-ID + IDR).',
      },
      {
        component: 'OtpInput',
        prop: 'length',
        type: 'number',
        defaultValue: '6',
        description: 'Number of verification slots with auto-advance and paste support.',
      },
      {
        component: 'FileUpload',
        prop: 'maxSizeBytes',
        type: 'number',
        defaultValue: '10485760',
        description: 'Client-side file size limit (complements server validation).',
      },
    ],
    accessibility: [
      'Combobox wires role="combobox" to role="listbox" with Escape close and Backspace chip removal.',
      'OtpInput provides individual "Digit N of M" accessible labels and ArrowLeft/ArrowRight navigation.',
      'DropdownMenu exposes role="menu" / role="menuitem" with Escape and outside-click dismissal.',
    ],
    customization: {
      summary:
        'All advanced form inputs inherit density-scaled --mc-control-md, --mc-input, and --mc-ring.',
      tokens: ['--mc-input', '--mc-ring', '--mc-popover', '--mc-primary', '--mc-destructive'],
      code: `.compact-forms {\n  --mc-density-scale: 0.86;\n}`,
      language: 'css',
      filename: 'forms-tokens.css',
    },
    related: [
      { slug: 'input', name: 'Input & FormField' },
      { slug: 'select', name: 'Select' },
    ],
  },
  enterprise: {
    slug: 'enterprise',
    name: 'Enterprise Admin, DevOps & AI Suite',
    category: 'Monarch Signature',
    status: 'stable',
    version: '0.1.0',
    description:
      'KanbanBoard (DnD + keyboard move), Timeline, RBAC PermissionMatrix, TerminalViewer log stream, and streaming AI ChatInterface with ToolCallDisplay and TokenUsageIndicator.',
    renderInteractiveHero: () => <EnterpriseSuiteShowcase />,
    usageCode: `import { ChatInterface, KanbanBoard, PermissionMatrix, TerminalViewer, Timeline } from '@monarch/react/enterprise';`,
    propsTable: [
      {
        component: 'KanbanBoard',
        prop: 'onCardMove',
        type: '(cardId: string, targetColumnId: string) => void',
        defaultValue: 'required',
        description: 'Fired by drag-and-drop or accessible keyboard column select.',
      },
      {
        component: 'PermissionMatrix',
        prop: 'onToggleGrant',
        type: '(roleId, permId, granted) => void',
        defaultValue: 'required',
        description: 'UI contract for RBAC permission state updates.',
      },
      {
        component: 'TerminalViewer',
        prop: 'logs',
        type: 'readonly LogEntry[]',
        defaultValue: 'required',
        description: 'Structured log stream with built-in level and keyword filtering.',
      },
      {
        component: 'ChatInterface',
        prop: 'tokenUsage',
        type: '{ used: number; limit: number }',
        defaultValue: 'undefined',
        description: 'Displays context window utilization progress bar.',
      },
    ],
    accessibility: [
      'KanbanBoard provides a keyboard-accessible column selector on every card as a WCAG drag-and-drop alternative.',
      'TerminalViewer and ChatInterface expose role="log" with aria-live="polite" announcements.',
      'PermissionMatrix labels every checkbox with "<Role>: <Permission>" and never acts as a client-only security boundary.',
    ],
    customization: {
      summary:
        'Enterprise modules share semantic surface, warning, success, and destructive tokens.',
      tokens: [
        '--mc-surface',
        '--mc-muted',
        '--mc-primary',
        '--mc-success',
        '--mc-warning',
        '--mc-destructive',
      ],
      code: `[data-slot='terminal'] {\n  --mc-background: #02050b;\n}`,
      language: 'css',
      filename: 'enterprise-tokens.css',
    },
    related: [
      { slug: 'data-table', name: 'DataTable' },
      { slug: 'charts', name: 'Charts & Data Viz' },
    ],
  },
};
