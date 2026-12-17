'use client';

import { Check, KeyRound, ShieldCheck, Sparkles, TerminalSquare } from 'lucide-react';
import { useState, type ReactNode, type SyntheticEvent } from 'react';

import { cn } from '../lib/cn.js';
import { OtpInput } from './advanced-forms.js';
import { Button } from './button.js';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  StatCard,
  type StatCardProps,
} from './card.js';
import {
  ChartContainer,
  DonutChart,
  GaugeChart,
  LineChart,
  type ChartSeries,
  type DonutSegment,
} from './charts.js';
import { DataTable, type DataTableColumn } from './data-table.js';
import {
  ChatInterface,
  KanbanBoard,
  PermissionMatrix,
  TerminalViewer,
  Timeline,
  type ChatMessageItem,
  type KanbanCardItem,
  type KanbanColumnDef,
  type LogEntry,
  type PermissionMatrixItem,
  type PermissionMatrixRole,
  type TimelineEntry,
} from './enterprise.js';
import { Alert, AlertDescription, AlertTitle, Badge, type StatusVariant } from './feedback.js';
import { FormField, Input, PasswordInput } from './input.js';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select.js';

/* ============================================================================
 * 1. AuthBlock — Login, Registration & OTP Verification UI Block
 *    (UI abstraction only — authentication protocols remain app-owned)
 * ============================================================================ */

export type AuthMode = 'login' | 'register' | 'otp';

export interface AuthCredentials {
  readonly email: string;
  readonly password: string;
  readonly fullName?: string;
}

export interface AuthBlockProps {
  readonly initialMode?: AuthMode;
  readonly title?: string;
  readonly description?: string;
  readonly onLogin?: (credentials: { email: string; password: string }) => void | Promise<void>;
  readonly onRegister?: (credentials: AuthCredentials) => void | Promise<void>;
  readonly onVerifyOtp?: (code: string) => void | Promise<void>;
  readonly ssoSlot?: ReactNode;
  readonly className?: string;
}

export function AuthBlock({
  initialMode = 'login',
  title,
  description,
  onLogin,
  onRegister,
  onVerifyOtp,
  ssoSlot,
  className,
}: AuthBlockProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const heading =
    title ??
    (mode === 'login'
      ? 'Sign in to workspace'
      : mode === 'register'
        ? 'Create enterprise account'
        : 'Two-factor verification');

  const subtitle =
    description ??
    (mode === 'login'
      ? 'Authenticate with your organization credentials.'
      : mode === 'register'
        ? 'Provision your seat with role-based access controls.'
        : 'Enter the 6-digit verification code from your authenticator app.');

  const handleSubmit = (event: SyntheticEvent): void => {
    event.preventDefault();
    setError(null);
    setStatusMessage(null);

    if (mode === 'otp') {
      if (otp.trim().length < 6) {
        setError('Please enter all 6 verification digits.');
        return;
      }
      setPending(true);
      void Promise.resolve(onVerifyOtp?.(otp.trim()))
        .then(() => {
          setStatusMessage('Verification code submitted.');
        })
        .catch(() => {
          setError('Verification failed. Please try again.');
        })
        .finally(() => {
          setPending(false);
        });
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid work email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (mode === 'register' && fullName.trim().length < 2) {
      setError('Enter your full name to continue.');
      return;
    }

    setPending(true);
    const task =
      mode === 'login'
        ? Promise.resolve(onLogin?.({ email: email.trim(), password }))
        : Promise.resolve(
            onRegister?.({
              email: email.trim(),
              password,
              fullName: fullName.trim(),
            }),
          );

    void task
      .then(() => {
        setStatusMessage(
          mode === 'login'
            ? `Authenticated request dispatched for ${email.trim()}.`
            : `Registration request dispatched for ${email.trim()}.`,
        );
      })
      .catch(() => {
        setError('Unable to complete request. Check credentials and retry.');
      })
      .finally(() => {
        setPending(false);
      });
  };

  return (
    <Card className={cn('mc-block-auth', className)} variant="elevated">
      <CardHeader>
        <div data-slot="block-auth-header">
          <span data-slot="block-auth-icon" aria-hidden="true">
            <KeyRound size={16} />
          </span>
          <div>
            <CardTitle>{heading}</CardTitle>
            <CardDescription>{subtitle}</CardDescription>
          </div>
        </div>
        <div role="tablist" aria-label="Authentication mode" data-slot="block-mode-tabs">
          {(
            [
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Register' },
              { id: 'otp', label: '2FA / OTP' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              data-slot="block-mode-tab"
              data-active={mode === tab.id || undefined}
              onClick={() => {
                setMode(tab.id);
                setError(null);
                setStatusMessage(null);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} noValidate data-slot="block-auth-form">
          {error ? (
            <Alert variant="destructive">
              <AlertTitle>Validation Required</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          {statusMessage ? (
            <Alert variant="success">
              <AlertTitle>Action Dispatched</AlertTitle>
              <AlertDescription>{statusMessage}</AlertDescription>
            </Alert>
          ) : null}

          {mode === 'register' ? (
            <FormField label="Full Name" required>
              <Input
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                }}
                placeholder="Alya Pratama"
                autoComplete="name"
              />
            </FormField>
          ) : null}

          {mode !== 'otp' ? (
            <>
              <FormField label="Work Email" required>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                  }}
                  placeholder="operator@monarch.dev"
                  autoComplete="email"
                />
              </FormField>
              <FormField
                label="Password"
                required
                description="Minimum 8 characters. Authentication is handled by your backend."
              >
                <PasswordInput
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                  }}
                  placeholder="Enter password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
              </FormField>
            </>
          ) : (
            <FormField
              label="One-Time Code"
              required
              description="Enter the 6-digit TOTP code from your device."
            >
              <OtpInput length={6} value={otp} onValueChange={setOtp} />
            </FormField>
          )}

          <Button type="submit" fullWidth loading={pending} loadingText="Processing...">
            {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Verify Code'}
          </Button>

          {ssoSlot ? <div data-slot="block-auth-sso">{ssoSlot}</div> : null}
        </form>
      </CardContent>
    </Card>
  );
}

/* ============================================================================
 * 2. AnalyticsDashboardBlock — Executive SaaS / BI Dashboard Block
 * ============================================================================ */

export interface AnalyticsRow {
  readonly id: string;
  readonly region: string;
  readonly requests: number;
  readonly latencyMs: number;
  readonly status: 'healthy' | 'degraded';
}

export interface AnalyticsDashboardBlockProps {
  readonly title?: string;
  readonly stats: readonly StatCardProps[];
  readonly labels: readonly string[];
  readonly series: readonly ChartSeries[];
  readonly allocation: readonly DonutSegment[];
  readonly rows: readonly AnalyticsRow[];
  readonly className?: string;
}

const ANALYTICS_COLUMNS: readonly DataTableColumn<AnalyticsRow>[] = [
  { id: 'region', header: 'Region', accessor: (row) => row.region, sortable: true },
  {
    id: 'requests',
    header: 'Requests / min',
    accessor: (row) => row.requests,
    sortable: true,
    align: 'end',
    cell: (row) => row.requests.toLocaleString(),
  },
  {
    id: 'latencyMs',
    header: 'P95 Latency (ms)',
    accessor: (row) => row.latencyMs,
    sortable: true,
    align: 'end',
  },
  {
    id: 'status',
    header: 'Status',
    accessor: (row) => row.status,
    cell: (row) => (
      <Badge variant={row.status === 'healthy' ? 'success' : 'warning'} dot>
        {row.status}
      </Badge>
    ),
  },
];

export function AnalyticsDashboardBlock({
  title = 'Platform Telemetry Overview',
  stats,
  labels,
  series,
  allocation,
  rows,
  className,
}: AnalyticsDashboardBlockProps) {
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d');

  return (
    <section aria-label={title} data-slot="block-dashboard" className={cn(className)}>
      <div data-slot="block-header-row">
        <div>
          <div data-slot="block-title">{title}</div>
          <div data-slot="block-subtitle">
            Real-time operational KPIs, time-series telemetry, and exportable regional metrics.
          </div>
        </div>
        <div role="group" aria-label="Timeframe" data-slot="block-mode-tabs">
          {(['7d', '30d', '90d'] as const).map((period) => (
            <button
              key={period}
              type="button"
              data-slot="block-mode-tab"
              data-active={range === period || undefined}
              aria-pressed={range === period}
              onClick={() => {
                setRange(period);
              }}
            >
              {period.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div data-slot="block-kpi-grid">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div data-slot="block-chart-grid">
        <ChartContainer
          title={`Throughput (${range.toUpperCase()})`}
          subtitle="Toggle Table for WCAG screen-reader and keyboard tabular inspection."
          labels={labels}
          series={series}
        >
          <LineChart labels={labels} series={series} />
        </ChartContainer>

        <Card>
          <CardHeader>
            <CardTitle>Traffic Allocation</CardTitle>
            <CardDescription>Distribution by workload class</CardDescription>
          </CardHeader>
          <CardContent>
            <DonutChart segments={allocation} centerLabel="Active" centerValue="100%" size={170} />
          </CardContent>
        </Card>
      </div>

      <DataTable
        data={rows}
        columns={ANALYTICS_COLUMNS}
        getRowId={(row) => row.id}
        searchable
        searchPlaceholder="Filter regions..."
        enableCsvExport
        csvFilename="regional-metrics.csv"
        pageSize={5}
      />
    </section>
  );
}

/* ============================================================================
 * 3. RbacConsoleBlock — Role, Permission & Audit Console Block
 * ============================================================================ */

export interface RbacMember {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: string;
  readonly status: 'active' | 'invited';
}

export interface RbacConsoleBlockProps {
  readonly members: readonly RbacMember[];
  readonly roles: readonly PermissionMatrixRole[];
  readonly permissions: readonly PermissionMatrixItem[];
  readonly grants: Readonly<Record<string, readonly string[]>>;
  readonly auditEvents: readonly TimelineEntry[];
  readonly onToggleGrant: (roleId: string, permissionId: string, granted: boolean) => void;
  readonly className?: string;
}

const RBAC_COLUMNS: readonly DataTableColumn<RbacMember>[] = [
  { id: 'name', header: 'Member', accessor: (m) => m.name, sortable: true },
  { id: 'email', header: 'Email', accessor: (m) => m.email, sortable: true },
  {
    id: 'role',
    header: 'Assigned Role',
    accessor: (m) => m.role,
    cell: (m) => <Badge variant="primary">{m.role}</Badge>,
  },
  {
    id: 'status',
    header: 'Status',
    accessor: (m) => m.status,
    cell: (m) => (
      <Badge variant={m.status === 'active' ? 'success' : 'info'} dot>
        {m.status}
      </Badge>
    ),
  },
];

export function RbacConsoleBlock({
  members,
  roles,
  permissions,
  grants,
  auditEvents,
  onToggleGrant,
  className,
}: RbacConsoleBlockProps) {
  return (
    <section aria-label="Access Control Console" data-slot="block-rbac" className={cn(className)}>
      <div data-slot="block-header-row">
        <div data-slot="block-icon-title">
          <ShieldCheck size={18} aria-hidden="true" />
          <div>
            <div data-slot="block-title">Role & Permission Governance</div>
            <div data-slot="block-subtitle">
              UI contract for RBAC policy review. Always enforce authorization server-side.
            </div>
          </div>
        </div>
      </div>

      <PermissionMatrix
        roles={roles}
        permissions={permissions}
        grants={grants}
        onToggleGrant={onToggleGrant}
      />

      <div data-slot="block-two-col">
        <DataTable
          data={members}
          columns={RBAC_COLUMNS}
          getRowId={(m) => m.id}
          searchable
          searchPlaceholder="Search members..."
          pageSize={5}
        />
        <Card>
          <CardHeader>
            <CardTitle>Policy Audit Trail</CardTitle>
            <CardDescription>Recent permission and session changes</CardDescription>
          </CardHeader>
          <CardContent>
            <Timeline items={auditEvents} />
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

/* ============================================================================
 * 4. DevOpsMonitorBlock — Service Health, Incident Board & Log Stream
 * ============================================================================ */

export interface ServiceHealthItem {
  readonly id: string;
  readonly name: string;
  readonly region: string;
  readonly loadPercent: number;
  readonly status: StatusVariant;
  readonly statusLabel: string;
}

export interface DevOpsMonitorBlockProps {
  readonly services: readonly ServiceHealthItem[];
  readonly columns: readonly KanbanColumnDef[];
  readonly incidents: readonly KanbanCardItem[];
  readonly onIncidentMove: (cardId: string, targetColumnId: string) => void;
  readonly logs: readonly LogEntry[];
  readonly className?: string;
}

export function DevOpsMonitorBlock({
  services,
  columns,
  incidents,
  onIncidentMove,
  logs,
  className,
}: DevOpsMonitorBlockProps) {
  return (
    <section
      aria-label="DevOps Incident Monitor"
      data-slot="block-devops"
      className={cn(className)}
    >
      <div data-slot="block-header-row">
        <div data-slot="block-icon-title">
          <TerminalSquare size={18} aria-hidden="true" />
          <div>
            <div data-slot="block-title">Service Health & Incident Response</div>
            <div data-slot="block-subtitle">
              Live gauges, incident triage workflow, and filterable structured logs.
            </div>
          </div>
        </div>
      </div>

      <div data-slot="block-service-grid">
        {services.map((svc) => (
          <Card key={svc.id}>
            <CardHeader>
              <div data-slot="block-header-row">
                <div>
                  <CardTitle>{svc.name}</CardTitle>
                  <CardDescription>{svc.region}</CardDescription>
                </div>
                <Badge variant={svc.status} dot>
                  {svc.statusLabel}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <GaugeChart value={svc.loadPercent} label="CPU Saturation" />
            </CardContent>
          </Card>
        ))}
      </div>

      <KanbanBoard columns={columns} cards={incidents} onCardMove={onIncidentMove} />

      <TerminalViewer title="cluster-us-east1.log" logs={logs} />
    </section>
  );
}

/* ============================================================================
 * 5. AiWorkspaceBlock — Model Selector, Prompt Presets & Streaming Chat
 * ============================================================================ */

export interface AiModelOption {
  readonly id: string;
  readonly label: string;
}

export interface AiWorkspaceBlockProps {
  readonly models: readonly AiModelOption[];
  readonly selectedModel: string;
  readonly onModelChange: (modelId: string) => void;
  readonly promptTemplates?: readonly string[];
  readonly messages: readonly ChatMessageItem[];
  readonly onSend: (prompt: string) => void;
  readonly isStreaming?: boolean;
  readonly onStop?: () => void;
  readonly onRegenerate?: () => void;
  readonly tokenUsage?: { readonly used: number; readonly limit: number };
  readonly className?: string;
}

export function AiWorkspaceBlock({
  models,
  selectedModel,
  onModelChange,
  promptTemplates = [],
  messages,
  onSend,
  isStreaming = false,
  onStop,
  onRegenerate,
  tokenUsage,
  className,
}: AiWorkspaceBlockProps) {
  return (
    <section aria-label="AI Operations Workspace" data-slot="block-ai" className={cn(className)}>
      <div data-slot="block-header-row">
        <div data-slot="block-icon-title">
          <Sparkles size={18} aria-hidden="true" />
          <div>
            <div data-slot="block-title">AI Engineering Copilot</div>
            <div data-slot="block-subtitle">
              Model routing, prompt templates, tool-call telemetry, and token budgets.
            </div>
          </div>
        </div>

        <div style={{ minWidth: '13rem' }}>
          <Select value={selectedModel} onValueChange={onModelChange}>
            <SelectTrigger aria-label="Select AI model">
              <SelectValue placeholder="Choose model" />
            </SelectTrigger>
            <SelectContent>
              {models.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {promptTemplates.length > 0 ? (
        <div data-slot="block-prompt-presets" role="group" aria-label="Prompt templates">
          {promptTemplates.map((template) => (
            <Button
              key={template}
              variant="outline"
              size="sm"
              disabled={isStreaming}
              onClick={() => {
                onSend(template);
              }}
            >
              {template}
            </Button>
          ))}
        </div>
      ) : null}

      <ChatInterface
        messages={messages}
        onSend={onSend}
        isStreaming={isStreaming}
        {...(onStop ? { onStop } : {})}
        {...(onRegenerate ? { onRegenerate } : {})}
        {...(tokenUsage ? { tokenUsage } : {})}
        headerSlot={<Badge variant="primary">{selectedModel}</Badge>}
      />
    </section>
  );
}

/* ============================================================================
 * 6. PricingSectionBlock — Localized Billing & Plan Comparison Block
 * ============================================================================ */

export interface PricingTier {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly monthlyPrice: number;
  readonly annualPrice: number;
  readonly badge?: string;
  readonly highlighted?: boolean;
  readonly features: readonly string[];
  readonly ctaLabel?: string;
}

export interface PricingSectionBlockProps {
  readonly tiers: readonly PricingTier[];
  readonly locale?: string;
  readonly currency?: string;
  readonly onSelectTier?: (tierId: string, cycle: 'monthly' | 'annual') => void;
  readonly className?: string;
}

export function PricingSectionBlock({
  tiers,
  locale = 'en-US',
  currency = 'USD',
  onSelectTier,
  className,
}: PricingSectionBlockProps) {
  const [cycle, setCycle] = useState<'monthly' | 'annual'>('annual');

  const formatPrice = (amount: number): string => {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
      }).format(amount);
    } catch {
      return `${currency} ${String(amount)}`;
    }
  };

  return (
    <section aria-label="Subscription Plans" data-slot="block-pricing" className={cn(className)}>
      <div data-slot="block-header-row">
        <div>
          <div data-slot="block-title">Enterprise Plans</div>
          <div data-slot="block-subtitle">
            Locale-aware pricing with transparent seat and telemetry scaling.
          </div>
        </div>
        <div role="group" aria-label="Billing cycle" data-slot="block-mode-tabs">
          <button
            type="button"
            data-slot="block-mode-tab"
            data-active={cycle === 'monthly' || undefined}
            aria-pressed={cycle === 'monthly'}
            onClick={() => {
              setCycle('monthly');
            }}
          >
            Monthly
          </button>
          <button
            type="button"
            data-slot="block-mode-tab"
            data-active={cycle === 'annual' || undefined}
            aria-pressed={cycle === 'annual'}
            onClick={() => {
              setCycle('annual');
            }}
          >
            Annual (-20%)
          </button>
        </div>
      </div>

      <div data-slot="block-pricing-grid">
        {tiers.map((tier) => {
          const amount = cycle === 'annual' ? tier.annualPrice : tier.monthlyPrice;
          return (
            <Card
              key={tier.id}
              variant={tier.highlighted ? 'elevated' : 'default'}
              data-highlighted={tier.highlighted || undefined}
            >
              <CardHeader>
                <div data-slot="block-header-row">
                  <CardTitle>{tier.name}</CardTitle>
                  {tier.badge ? <Badge variant="primary">{tier.badge}</Badge> : null}
                </div>
                <CardDescription>{tier.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div data-slot="block-price-row" className="mc-tabular-nums">
                  <span data-slot="block-price-amount">{formatPrice(amount)}</span>
                  <span data-slot="block-price-unit">/ month</span>
                </div>
                <ul data-slot="block-feature-list">
                  {tier.features.map((feature) => (
                    <li key={feature} data-slot="block-feature-item">
                      <Check size={14} aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  variant={tier.highlighted ? 'monarch' : 'outline'}
                  fullWidth
                  onClick={() => {
                    onSelectTier?.(tier.id, cycle);
                  }}
                >
                  {tier.ctaLabel ?? `Choose ${tier.name}`}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
