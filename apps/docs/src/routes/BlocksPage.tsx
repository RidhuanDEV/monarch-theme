import { useState } from 'react';

import {
  AiWorkspaceBlock,
  AnalyticsDashboardBlock,
  AuthBlock,
  Button,
  DevOpsMonitorBlock,
  PricingSectionBlock,
  RbacConsoleBlock,
  type ChatMessageItem,
  type KanbanCardItem,
} from '@monarch/react';

import { ComponentPreview } from '@/components/docs/ComponentPreview';
import { InstallPanel } from '@/components/docs/InstallPanel';
import { DocsLayout } from '@/layouts/DocsLayout';

type BlockCategory = 'All' | 'Analytics' | 'Auth' | 'RBAC' | 'DevOps' | 'AI' | 'Pricing';

const CATEGORIES: readonly BlockCategory[] = [
  'All',
  'Analytics',
  'Auth',
  'RBAC',
  'DevOps',
  'AI',
  'Pricing',
];

export function BlocksPage() {
  const [category, setCategory] = useState<BlockCategory>('All');
  const [currencyMode, setCurrencyMode] = useState<'USD' | 'IDR'>('USD');

  const [grants, setGrants] = useState<Record<string, readonly string[]>>({
    admin: ['deploy', 'billing', 'audit'],
    operator: ['deploy', 'audit'],
    auditor: ['audit'],
  });

  const [incidents, setIncidents] = useState<readonly KanbanCardItem[]>([
    {
      id: 'inc-101',
      columnId: 'triage',
      title: 'Edge TLS handshake spike',
      description: 'Investigate ap-southeast-1 ingress pool.',
      priority: 'urgent',
    },
    {
      id: 'inc-102',
      columnId: 'mitigating',
      title: 'Replica lag on analytics-ro',
      description: 'Rebalancing read traffic to standby.',
      priority: 'high',
    },
    {
      id: 'inc-103',
      columnId: 'resolved',
      title: 'CDN cache invalidation verified',
      description: 'Revision 00004 serving globally.',
      priority: 'low',
    },
  ]);

  const [selectedModel, setSelectedModel] = useState('gemini-2.5-pro');
  const [aiMessages, setAiMessages] = useState<readonly ChatMessageItem[]>([
    {
      id: 'ai-1',
      role: 'assistant',
      content:
        'Monarch Copilot ready. Choose a prompt template or enter a query to inspect service health, RBAC grants, or deployment telemetry.',
      citations: ['monarch-theme', 'us-east1'],
    },
  ]);

  const [selectedPlanNotice, setSelectedPlanNotice] = useState<string | null>(null);

  const show = (target: Exclude<BlockCategory, 'All'>): boolean =>
    category === 'All' || category === target;

  return (
    <DocsLayout
      headings={[
        { id: 'install', title: 'Installation' },
        { id: 'analytics', title: 'Analytics Dashboard' },
        { id: 'auth', title: 'Authentication & 2FA' },
        { id: 'rbac', title: 'RBAC Admin Console' },
        { id: 'devops', title: 'DevOps Incident Monitor' },
        { id: 'ai', title: 'AI Operations Workspace' },
        { id: 'pricing', title: 'Localized Pricing & Billing' },
      ]}
    >
      <div className="flex flex-col gap-10">
        <header className="flex flex-col gap-3 border-b border-[var(--mc-border)] pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded border border-[var(--mc-primary)] bg-[color-mix(in_srgb,var(--mc-primary)_14%,transparent)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--mc-primary)] uppercase">
              Phase 8 · 6 Enterprise Templates
            </span>
          </div>
          <h1 className="font-[var(--mc-font-display)] text-3xl font-bold tracking-tight text-[var(--mc-foreground)] sm:text-4xl">
            Enterprise UI Blocks & Application Templates
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-[var(--mc-muted-foreground)] sm:text-base">
            Production-ready application templates composed strictly from Monarch primitives with
            typed callback contracts. Install via npm subpath{' '}
            <code className="font-mono text-xs text-[var(--mc-primary)]">
              @monarch/react/blocks
            </code>{' '}
            or copy directly from the{' '}
            <code className="font-mono text-xs text-[var(--mc-primary)]">@monarch/blocks</code>{' '}
            registry.
          </p>

          <div
            role="tablist"
            aria-label="Filter template category"
            className="mt-2 flex flex-wrap gap-1.5"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                onClick={() => {
                  setCategory(cat);
                }}
                className={`mc-focus-ring rounded-[var(--mc-radius-xs)] border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'border-[var(--mc-primary)] bg-[var(--mc-primary)] text-[var(--mc-primary-foreground)]'
                    : 'border-[var(--mc-border)] bg-[var(--mc-surface)] text-[var(--mc-muted-foreground)] hover:border-[var(--mc-primary)] hover:text-[var(--mc-foreground)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </header>

        <section id="install" className="scroll-mt-20">
          <InstallPanel componentName="blocks" />
        </section>

        {show('Analytics') ? (
          <section id="analytics" className="scroll-mt-20">
            <ComponentPreview
              title="Analytics Dashboard Block"
              filename="AnalyticsDashboard.tsx"
              code={`import { AnalyticsDashboardBlock } from '@monarch/react/blocks';

<AnalyticsDashboardBlock
  stats={kpiStats}
  labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']}
  series={telemetrySeries}
  allocation={workloadAllocation}
  rows={regionalRows}
/>`}
            >
              <AnalyticsDashboardBlock
                stats={[
                  { label: 'Active Tenants', value: '1,428', delta: '+14.2%', trend: 'up' },
                  { label: 'Requests / min', value: '68.4k', delta: '+9.8%', trend: 'up' },
                  { label: 'P95 Latency', value: '22 ms', delta: '-6.1%', trend: 'down' },
                  { label: 'Availability', value: '99.98%', delta: 'SLA Met', trend: 'neutral' },
                ]}
                labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']}
                series={[
                  { id: 'api', label: 'API Requests (k)', values: [148, 176, 169, 212, 238, 265] },
                  { id: 'cache', label: 'Edge Cached (k)', values: [104, 131, 128, 164, 189, 214] },
                ]}
                allocation={[
                  { id: 'api', label: 'Core API', value: 52 },
                  { id: 'web', label: 'Web App', value: 28 },
                  { id: 'jobs', label: 'Async Workers', value: 20 },
                ]}
                rows={[
                  {
                    id: 'r1',
                    region: 'us-east1 (South Carolina)',
                    requests: 28450,
                    latencyMs: 19,
                    status: 'healthy',
                  },
                  {
                    id: 'r2',
                    region: 'asia-southeast2 (Jakarta)',
                    requests: 21920,
                    latencyMs: 24,
                    status: 'healthy',
                  },
                  {
                    id: 'r3',
                    region: 'europe-west1 (Belgium)',
                    requests: 18030,
                    latencyMs: 38,
                    status: 'degraded',
                  },
                ]}
              />
            </ComponentPreview>
          </section>
        ) : null}

        {show('Auth') ? (
          <section id="auth" className="scroll-mt-20">
            <ComponentPreview
              title="Authentication & 2FA Verification Block"
              filename="AuthFlow.tsx"
              code={`import { AuthBlock } from '@monarch/react/blocks';

<AuthBlock
  onLogin={async ({ email, password }) => api.signIn(email, password)}
  onRegister={async (payload) => api.register(payload)}
  onVerifyOtp={async (code) => api.verifyTotp(code)}
/>`}
            >
              <AuthBlock
                ssoSlot={
                  <Button variant="outline" fullWidth>
                    Continue with Enterprise SSO
                  </Button>
                }
              />
            </ComponentPreview>
          </section>
        ) : null}

        {show('RBAC') ? (
          <section id="rbac" className="scroll-mt-20">
            <ComponentPreview
              title="RBAC Governance & Audit Console Block"
              filename="RbacConsole.tsx"
              code={`import { RbacConsoleBlock } from '@monarch/react/blocks';

<RbacConsoleBlock
  members={members}
  roles={roles}
  permissions={permissions}
  grants={grants}
  auditEvents={auditEvents}
  onToggleGrant={handleToggleGrant}
/>`}
            >
              <RbacConsoleBlock
                members={[
                  {
                    id: 'm1',
                    name: 'Alya Pratama',
                    email: 'alya@monarch.dev',
                    role: 'Admin',
                    status: 'active',
                  },
                  {
                    id: 'm2',
                    name: 'Bima Wijaya',
                    email: 'bima@monarch.dev',
                    role: 'Operator',
                    status: 'active',
                  },
                  {
                    id: 'm3',
                    name: 'Nadia Kusuma',
                    email: 'nadia@monarch.dev',
                    role: 'Auditor',
                    status: 'invited',
                  },
                ]}
                roles={[
                  { id: 'admin', name: 'Admin' },
                  { id: 'operator', name: 'Operator' },
                  { id: 'auditor', name: 'Auditor' },
                ]}
                permissions={[
                  { id: 'deploy', label: 'Deploy Revisions', scope: 'cloudrun:deploy' },
                  { id: 'billing', label: 'Manage Billing', scope: 'billing:admin' },
                  { id: 'audit', label: 'Read Audit Logs', scope: 'audit:read' },
                ]}
                grants={grants}
                auditEvents={[
                  {
                    id: 'a1',
                    title: 'Admin verified revision 00004',
                    timestamp: '4m ago',
                    description: 'Zero axe-core or console errors reported.',
                    tone: 'success',
                  },
                  {
                    id: 'a2',
                    title: 'Operator role updated',
                    timestamp: '35m ago',
                    description: 'Granted read-only access to regional audit stream.',
                    tone: 'primary',
                  },
                ]}
                onToggleGrant={(roleId, permId, granted) => {
                  setGrants((prev) => {
                    const current = prev[roleId] ?? [];
                    const next = granted
                      ? Array.from(new Set([...current, permId]))
                      : current.filter((p) => p !== permId);
                    return { ...prev, [roleId]: next };
                  });
                }}
              />
            </ComponentPreview>
          </section>
        ) : null}

        {show('DevOps') ? (
          <section id="devops" className="scroll-mt-20">
            <ComponentPreview
              title="DevOps Service Health & Incident Monitor Block"
              filename="DevOpsMonitor.tsx"
              code={`import { DevOpsMonitorBlock } from '@monarch/react/blocks';

<DevOpsMonitorBlock
  services={services}
  columns={incidentColumns}
  incidents={incidents}
  onIncidentMove={handleIncidentMove}
  logs={clusterLogs}
/>`}
            >
              <DevOpsMonitorBlock
                services={[
                  {
                    id: 's1',
                    name: 'monarch-docs',
                    region: 'us-east1',
                    loadPercent: 34,
                    status: 'success',
                    statusLabel: 'Healthy',
                  },
                  {
                    id: 's2',
                    name: 'registry-edge',
                    region: 'asia-southeast2',
                    loadPercent: 61,
                    status: 'info',
                    statusLabel: 'Scaling',
                  },
                  {
                    id: 's3',
                    name: 'analytics-ingest',
                    region: 'europe-west1',
                    loadPercent: 82,
                    status: 'warning',
                    statusLabel: 'Elevated',
                  },
                ]}
                columns={[
                  { id: 'triage', title: 'Triage', limit: 3 },
                  { id: 'mitigating', title: 'Mitigating', limit: 2 },
                  { id: 'resolved', title: 'Resolved' },
                ]}
                incidents={incidents}
                onIncidentMove={(cardId, targetColumnId) => {
                  setIncidents((prev) =>
                    prev.map((c) => (c.id === cardId ? { ...c, columnId: targetColumnId } : c)),
                  );
                }}
                logs={[
                  {
                    id: 'l1',
                    timestamp: '08:40:12',
                    level: 'info',
                    source: 'cloud-run',
                    message: 'Cloud Run revision monarch-theme-00004-cfs Ready=True',
                  },
                  {
                    id: 'l2',
                    timestamp: '08:41:03',
                    level: 'warn',
                    source: 'autoscaler',
                    message: 'europe-west1 queue depth reached 82% threshold',
                  },
                  {
                    id: 'l3',
                    timestamp: '08:41:28',
                    level: 'info',
                    source: 'ingress',
                    message: 'Auto-balanced ingress across healthy replicas',
                  },
                ]}
              />
            </ComponentPreview>
          </section>
        ) : null}

        {show('AI') ? (
          <section id="ai" className="scroll-mt-20">
            <ComponentPreview
              title="AI Engineering Workspace Block"
              filename="AiWorkspace.tsx"
              code={`import { AiWorkspaceBlock } from '@monarch/react/blocks';

<AiWorkspaceBlock
  models={models}
  selectedModel={selectedModel}
  onModelChange={setSelectedModel}
  promptTemplates={['Summarize P95 latency', 'Audit RBAC drift']}
  messages={messages}
  onSend={handleSend}
  tokenUsage={{ used: 3120, limit: 16000 }}
/>`}
            >
              <AiWorkspaceBlock
                models={[
                  { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
                  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
                ]}
                selectedModel={selectedModel}
                onModelChange={setSelectedModel}
                promptTemplates={[
                  'Summarize P95 latency',
                  'Audit RBAC drift',
                  'Check benchmark budget',
                ]}
                messages={aiMessages}
                tokenUsage={{ used: 3120 + aiMessages.length * 180, limit: 16000 }}
                onSend={(prompt) => {
                  const id = String(aiMessages.length + 1);
                  setAiMessages((prev) => [
                    ...prev,
                    { id: `u-${id}`, role: 'user', content: prompt },
                    {
                      id: `a-${id}`,
                      role: 'assistant',
                      content: `[${selectedModel}] Executed "${prompt}". All 22 Monarch registry modules and automated accessibility checks are passing.`,
                      toolCalls: [
                        {
                          id: `tc-${id}`,
                          name: 'inspectTelemetry',
                          status: 'completed',
                          summary: '0 critical alerts',
                        },
                      ],
                    },
                  ]);
                }}
              />
            </ComponentPreview>
          </section>
        ) : null}

        {show('Pricing') ? (
          <section id="pricing" className="scroll-mt-20">
            <ComponentPreview
              title="Localized Pricing & Subscription Block (EN / ID)"
              filename="PricingSection.tsx"
              code={`import { PricingSectionBlock } from '@monarch/react/blocks';

<PricingSectionBlock
  locale="id-ID"
  currency="IDR"
  tiers={tiers}
  onSelectTier={(tierId, cycle) => checkout(tierId, cycle)}
/>`}
            >
              <div className="flex w-full flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant={currencyMode === 'USD' ? 'default' : 'outline'}
                      onClick={() => {
                        setCurrencyMode('USD');
                      }}
                    >
                      en-US (USD)
                    </Button>
                    <Button
                      size="sm"
                      variant={currencyMode === 'IDR' ? 'default' : 'outline'}
                      onClick={() => {
                        setCurrencyMode('IDR');
                      }}
                    >
                      id-ID (IDR)
                    </Button>
                  </div>
                  {selectedPlanNotice ? (
                    <span className="font-mono text-xs text-[var(--mc-primary)]">
                      {selectedPlanNotice}
                    </span>
                  ) : null}
                </div>

                <PricingSectionBlock
                  locale={currencyMode === 'IDR' ? 'id-ID' : 'en-US'}
                  currency={currencyMode}
                  onSelectTier={(tierId, cycle) => {
                    setSelectedPlanNotice(`Selected "${tierId}" (${cycle} billing)`);
                  }}
                  tiers={
                    currencyMode === 'IDR'
                      ? [
                          {
                            id: 'starter',
                            name: 'Starter',
                            description: 'Untuk tim produk dan prototipe awal.',
                            monthlyPrice: 490000,
                            annualPrice: 390000,
                            features: [
                              'Semua 22 modul registry Monarch',
                              'Theme Builder & ekspor JSON v1',
                              'Dukungan WCAG 2.2 AA & RTL',
                            ],
                          },
                          {
                            id: 'growth',
                            name: 'Growth',
                            description: 'Untuk aplikasi SaaS dan dashboard analitik.',
                            monthlyPrice: 1490000,
                            annualPrice: 1190000,
                            badge: 'Recommended',
                            highlighted: true,
                            features: [
                              'Virtualized DataTable 100k baris',
                              'RBAC Console & DevOps Monitor',
                              'Prioritas dukungan integrasi',
                            ],
                          },
                          {
                            id: 'enterprise',
                            name: 'Enterprise',
                            description: 'Skala multi-tenant, SSO, dan SLA khusus.',
                            monthlyPrice: 4990000,
                            annualPrice: 3990000,
                            features: [
                              'Desain token & preset brand kustom',
                              'Audit aksesibilitas & keamanan',
                              'Dedicated engineering SLA',
                            ],
                          },
                        ]
                      : [
                          {
                            id: 'starter',
                            name: 'Starter',
                            description: 'For product teams shipping modern web apps.',
                            monthlyPrice: 29,
                            annualPrice: 23,
                            features: [
                              'All 22 Monarch registry modules',
                              'Theme Builder & validated JSON export',
                              'WCAG 2.2 AA & RTL built-in',
                            ],
                          },
                          {
                            id: 'growth',
                            name: 'Growth',
                            description: 'For SaaS platforms and analytics workloads.',
                            monthlyPrice: 99,
                            annualPrice: 79,
                            badge: 'Recommended',
                            highlighted: true,
                            features: [
                              '100k-row virtualized DataTable',
                              'RBAC Console & DevOps Monitor',
                              'Priority integration support',
                            ],
                          },
                          {
                            id: 'enterprise',
                            name: 'Enterprise',
                            description: 'Multi-tenant governance, SSO, and custom SLA.',
                            monthlyPrice: 299,
                            annualPrice: 239,
                            features: [
                              'Custom brand token presets',
                              'Security & WCAG compliance review',
                              'Dedicated engineering SLA',
                            ],
                          },
                        ]
                  }
                />
              </div>
            </ComponentPreview>
          </section>
        ) : null}
      </div>
    </DocsLayout>
  );
}
