import { useState, type ReactNode } from 'react';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarGroup,
  Badge,
  Blockquote,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Code,
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  DataTable,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  EmptyState,
  FormField,
  Grid,
  Heading,
  Input,
  Kbd,
  Pagination,
  PasswordInput,
  Progress,
  RadioGroup,
  RadioGroupItem,
  SearchInput,
  Separator,
  Skeleton,
  Slider,
  Spinner,
  Stack,
  StatCard,
  Stepper,
  Switch,
  SystemPanel,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Textarea,
  ToastProvider,
  Tooltip,
  useToast,
  type DataTableColumn,
} from '@monarch/react';

import { ComponentPreview } from '@/components/docs/ComponentPreview';
import type { PropRow } from '@/examples/component-examples';

export interface EnterpriseComponentDocSpec {
  readonly slug: string;
  readonly name: string;
  readonly category: string;
  readonly status: 'stable' | 'beta' | 'experimental';
  readonly version: string;
  readonly description: string;
  readonly renderInteractiveHero: () => ReactNode;
  readonly usageCode: string;
  readonly propsTable: readonly PropRow[];
  readonly accessibility: readonly string[];
  readonly customization: {
    readonly summary: string;
    readonly tokens: readonly string[];
    readonly code: string;
    readonly language: 'css' | 'tsx';
    readonly filename: string;
  };
  readonly related: readonly { readonly slug: string; readonly name: string }[];
}

function InputHeroPreview() {
  const [endpoint, setEndpoint] = useState('https://api.monarch.dev/v1');
  const [errorMode, setErrorMode] = useState(false);

  return (
    <ComponentPreview
      title="Input, PasswordInput, SearchInput & FormField"
      filename="InputShowcase.tsx"
      code={`<FormField label="API Endpoint" description="HTTPS origin required." error={errorMode ? 'Invalid URL' : undefined} required>
  <Input value={endpoint} onValueChange={setEndpoint} clearable />
</FormField>
<PasswordInput aria-label="API Secret" defaultValue="mc_live_98341" />`}
      controls={
        <label className="inline-flex items-center gap-2 text-xs text-[var(--mc-muted-foreground)]">
          <input
            type="checkbox"
            checked={errorMode}
            onChange={(e) => {
              setErrorMode(e.target.checked);
            }}
          />
          <span>Simulate Error</span>
        </label>
      }
    >
      <div className="flex w-full max-w-md flex-col gap-4">
        <FormField
          label="API Endpoint"
          description="HTTPS origin required for webhook dispatch."
          error={errorMode ? 'Please enter a valid HTTPS URL.' : undefined}
          required
        >
          <Input value={endpoint} onValueChange={setEndpoint} clearable />
        </FormField>
        <PasswordInput aria-label="Webhook Secret" defaultValue="mc_live_98341" />
        <SearchInput aria-label="Search endpoints" placeholder="Filter routes..." />
        <Textarea aria-label="Notes" placeholder="Deployment notes..." showCount maxLength={120} />
      </div>
    </ComponentPreview>
  );
}

function CheckboxHeroPreview() {
  const [allChecked, setAllChecked] = useState<boolean | 'indeterminate'>('indeterminate');
  const [enabled, setEnabled] = useState(true);
  const [tier, setTier] = useState('enterprise');
  const [threshold, setThreshold] = useState(65);

  return (
    <ComponentPreview
      title="Checkbox, Switch, RadioGroup & Slider"
      filename="SelectionControls.tsx"
      code={`<Checkbox label="Select all shards" checked={allChecked} onCheckedChange={setAllChecked} />
<Switch label="Auto-scale workers" checked={enabled} onCheckedChange={setEnabled} />
<RadioGroup value={tier} onValueChange={setTier}>
  <RadioGroupItem value="starter" label="Starter Tier" />
  <RadioGroupItem value="enterprise" label="Enterprise" />
</RadioGroup>
<Slider label="Alert Threshold" value={threshold} onValueChange={setThreshold} showValue />`}
    >
      <div className="flex w-full max-w-md flex-col gap-4">
        <Checkbox
          label="Select all shards"
          description="Supports true, false, and indeterminate mixed states."
          checked={allChecked}
          onCheckedChange={setAllChecked}
        />
        <Switch
          label="Enable real-time telemetry"
          description="Streams health metrics every 5 seconds."
          checked={enabled}
          onCheckedChange={setEnabled}
        />
        <RadioGroup value={tier} onValueChange={setTier} orientation="horizontal">
          <RadioGroupItem value="starter" label="Starter" />
          <RadioGroupItem value="enterprise" label="Enterprise" />
        </RadioGroup>
        <Slider
          label="CPU Alert Threshold"
          value={threshold}
          onValueChange={setThreshold}
          showValue
          formatValue={(v) => `${String(v)}%`}
        />
      </div>
    </ComponentPreview>
  );
}

function TabsHeroPreview() {
  const [variant, setVariant] = useState<'default' | 'underline'>('default');
  return (
    <ComponentPreview
      title="Tabs with Roving Keyboard Navigation"
      filename="TabsShowcase.tsx"
      code={`<Tabs defaultValue="overview" variant="${variant}">
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="audit">Audit Log</TabsTrigger>
    <TabsTrigger value="settings">Settings</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">Cluster health summary.</TabsContent>
</Tabs>`}
      controls={
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            className="mc-btn mc-btn--outline mc-btn--xs"
            onClick={() => {
              setVariant((prev) => (prev === 'default' ? 'underline' : 'default'));
            }}
          >
            Variant: {variant}
          </button>
        </div>
      }
    >
      <div className="w-full max-w-lg">
        <Tabs defaultValue="overview" variant={variant}>
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="audit">Audit Log</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <p className="text-sm text-[var(--mc-muted-foreground)]">
              All 12 regional worker nodes reporting 99.98% availability.
            </p>
          </TabsContent>
          <TabsContent value="audit">
            <p className="text-sm text-[var(--mc-muted-foreground)]">
              Last policy update verified 4 minutes ago by admin@monarch.dev.
            </p>
          </TabsContent>
          <TabsContent value="settings">
            <p className="text-sm text-[var(--mc-muted-foreground)]">
              Retention set to 90 days with automated compliance exports.
            </p>
          </TabsContent>
        </Tabs>
      </div>
    </ComponentPreview>
  );
}

function ToastTriggerDemo() {
  const { toast } = useToast();
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="default"
        size="sm"
        onClick={() => {
          toast({
            title: 'Deployment Live',
            description: 'Revision monarch-theme-00002 is serving 100% of traffic.',
            variant: 'success',
          });
        }}
      >
        Success Toast
      </Button>
      <Button
        variant="warning"
        size="sm"
        onClick={() => {
          toast({
            title: 'Quota Warning',
            description: 'Approaching 85% of monthly compute allocation.',
            variant: 'warning',
          });
        }}
      >
        Warning Toast
      </Button>
      <Button
        variant="destructive"
        size="sm"
        onClick={() => {
          toast({
            title: 'Sync Failed',
            description: 'Upstream webhook timed out after 10s.',
            variant: 'destructive',
          });
        }}
      >
        Error Toast
      </Button>
    </div>
  );
}

function CommandAndDrawerDemo() {
  const [lastCmd, setLastCmd] = useState('None');
  return (
    <ComponentPreview
      title="Command Palette, Drawer & Tooltip"
      filename="OverlaysShowcase.tsx"
      code={`<Command>
  <CommandInput placeholder="Run action..." />
  <CommandList>
    <CommandGroup heading="Workspace">
      <CommandItem value="Deploy" shortcut="⌘D">Deploy Service</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>`}
    >
      <div className="flex w-full max-w-lg flex-col gap-4">
        <Command>
          <CommandInput placeholder="Filter commands..." />
          <CommandList>
            <CommandGroup heading="Operations">
              <CommandItem value="Deploy Production" shortcut="⌘D" onSelect={setLastCmd}>
                Deploy Production
              </CommandItem>
              <CommandItem value="Inspect Logs" shortcut="⌘L" onSelect={setLastCmd}>
                Inspect Logs
              </CommandItem>
              <CommandItem value="Export Theme JSON" shortcut="⌘E" onSelect={setLastCmd}>
                Export Theme JSON
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--mc-muted-foreground)]">
          <span>Selected command: {lastCmd}</span>
          <div className="flex items-center gap-2">
            <Tooltip content="Opens right-side inspection sheet">
              <Drawer>
                <DrawerTrigger className="mc-btn mc-btn--outline mc-btn--sm">
                  Open Drawer
                </DrawerTrigger>
                <DrawerContent side="right">
                  <DrawerHeader>
                    <DrawerTitle>Entity Inspector</DrawerTitle>
                    <DrawerDescription>
                      Top-Layer native drawer supporting left, right, top, and bottom edges.
                    </DrawerDescription>
                  </DrawerHeader>
                  <p className="text-sm text-[var(--mc-muted-foreground)]">
                    Press Escape or click outside to close and restore focus cleanly.
                  </p>
                  <DrawerFooter>
                    <DrawerClose className="mc-btn mc-btn--monarch mc-btn--sm">Done</DrawerClose>
                  </DrawerFooter>
                </DrawerContent>
              </Drawer>
            </Tooltip>
          </div>
        </div>
      </div>
    </ComponentPreview>
  );
}

interface ServiceRecord {
  readonly id: string;
  readonly service: string;
  readonly region: string;
  readonly status: 'Healthy' | 'Degraded' | 'Deploying';
  readonly latencyMs: number;
}

const DEMO_SERVICES: readonly ServiceRecord[] = [
  { id: 'svc-1', service: 'monarch-docs', region: 'us-east1', status: 'Healthy', latencyMs: 24 },
  { id: 'svc-2', service: 'auth-gateway', region: 'us-east1', status: 'Healthy', latencyMs: 18 },
  {
    id: 'svc-3',
    service: 'billing-worker',
    region: 'europe-west1',
    status: 'Degraded',
    latencyMs: 142,
  },
  {
    id: 'svc-4',
    service: 'registry-cdn',
    region: 'asia-southeast1',
    status: 'Healthy',
    latencyMs: 31,
  },
  {
    id: 'svc-5',
    service: 'analytics-ingest',
    region: 'us-west1',
    status: 'Deploying',
    latencyMs: 67,
  },
];

const DEMO_COLUMNS: readonly DataTableColumn<ServiceRecord>[] = [
  { id: 'service', header: 'Service', accessor: (r) => r.service, sortable: true },
  { id: 'region', header: 'Region', accessor: (r) => r.region, sortable: true },
  {
    id: 'status',
    header: 'Status',
    accessor: (r) => r.status,
    sortable: true,
    cell: (r) => (
      <Badge
        variant={
          r.status === 'Healthy' ? 'success' : r.status === 'Degraded' ? 'warning' : 'primary'
        }
        dot
      >
        {r.status}
      </Badge>
    ),
  },
  {
    id: 'latencyMs',
    header: 'P95 Latency',
    accessor: (r) => r.latencyMs,
    sortable: true,
    align: 'end',
    cell: (r) => <span className="font-mono">{String(r.latencyMs)} ms</span>,
  },
];

function DataTableDemo() {
  return (
    <ComponentPreview
      title="Enterprise DataTable"
      filename="ServiceDataTable.tsx"
      code={`<DataTable
  data={services}
  columns={columns}
  getRowId={(r) => r.id}
  selectable
  enableColumnVisibility
  enableCsvExport
  renderExpandedRow={(row) => <div>Region: {row.region}</div>}
/>`}
    >
      <div className="w-full">
        <DataTable
          data={DEMO_SERVICES}
          columns={DEMO_COLUMNS}
          getRowId={(r) => r.id}
          selectable
          pageSize={4}
          pageSizeOptions={[4, 10]}
          renderExpandedRow={(row) => (
            <div className="text-xs text-[var(--mc-muted-foreground)]">
              Service <strong className="text-[var(--mc-foreground)]">{row.service}</strong> in{' '}
              <code>{row.region}</code> — P95 latency {String(row.latencyMs)} ms.
            </div>
          )}
        />
      </div>
    </ComponentPreview>
  );
}

function NavigationDemo() {
  const [page, setPage] = useState(2);
  const [step, setStep] = useState(1);
  return (
    <ComponentPreview
      title="Breadcrumb, Pagination & Stepper"
      filename="NavigationShowcase.tsx"
      code={`<Breadcrumb>...</Breadcrumb>
<Stepper activeStep={step} onStepSelect={setStep} steps={[...]} />
<Pagination page={page} totalPages={8} onPageChange={setPage} />`}
    >
      <div className="flex w-full flex-col gap-5">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#workspace">Workspace</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="#services">Services</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>monarch-theme</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Stepper
          activeStep={step}
          onStepSelect={setStep}
          steps={[
            { id: 'audit', title: 'Audit', description: 'Baseline verified' },
            { id: 'build', title: 'Build', description: 'Compiling tokens' },
            { id: 'release', title: 'Release', description: 'Ready for review' },
          ]}
        />
        <Pagination page={page} totalPages={8} onPageChange={setPage} />
      </div>
    </ComponentPreview>
  );
}

export const ENTERPRISE_COMPONENT_DOCS: Readonly<Record<string, EnterpriseComponentDocSpec>> = {
  input: {
    slug: 'input',
    name: 'Input & Form Field',
    category: 'Forms',
    status: 'stable',
    version: '0.1.0',
    description:
      'Accessible Input, PasswordInput, SearchInput, Textarea, Label, and FormField with auto-wired ARIA descriptions, errors, addons, and clearable state.',
    renderInteractiveHero: () => <InputHeroPreview />,
    usageCode: `import { FormField, Input, PasswordInput, SearchInput, Textarea } from '@monarch/react';

export function ProfileForm() {
  return (
    <FormField label="Workspace URL" description="Lowercase letters and hyphens." required>
      <Input placeholder="https://app.example.com" clearable />
    </FormField>
  );
}`,
    propsTable: [
      {
        component: 'FormField',
        prop: 'label',
        type: 'ReactNode',
        defaultValue: 'undefined',
        description: 'Visible label automatically linked via htmlFor.',
      },
      {
        component: 'FormField',
        prop: 'error',
        type: 'ReactNode',
        defaultValue: 'undefined',
        description: 'Error alert automatically linked via aria-describedby and sets aria-invalid.',
      },
      {
        component: 'Input',
        prop: 'size',
        type: "'sm' | 'md' | 'lg'",
        defaultValue: "'md'",
        description: 'Density-aware control height.',
      },
      {
        component: 'Input',
        prop: 'clearable',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Renders an accessible clear button when non-empty.',
      },
      {
        component: 'Textarea',
        prop: 'showCount',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Displays live character count with optional maxLength.',
      },
    ],
    accessibility: [
      'FormField generates stable IDs and connects label, description, and role="alert" error messages via aria-describedby.',
      'PasswordInput visibility toggle uses aria-pressed and descriptive show/hide labels.',
      'Clearable inputs restore focus to the input element after clearing.',
    ],
    customization: {
      summary: 'Override input border, focus ring, and density control height tokens.',
      tokens: ['--mc-input', '--mc-ring', '--mc-destructive', '--mc-control-md', '--mc-radius'],
      code: `.compact-form {\n  --mc-density-scale: 0.86;\n  --mc-radius: 2px;\n}`,
      language: 'css',
      filename: 'input-tokens.css',
    },
    related: [
      { slug: 'select', name: 'Select' },
      { slug: 'checkbox', name: 'Checkbox' },
    ],
  },
  checkbox: {
    slug: 'checkbox',
    name: 'Checkbox, Switch, Radio & Slider',
    category: 'Forms',
    status: 'stable',
    version: '0.1.0',
    description:
      'Accessible Checkbox (with indeterminate mixed state), Switch, RadioGroup, and Slider form controls with native FormData compatibility.',
    renderInteractiveHero: () => <CheckboxHeroPreview />,
    usageCode: `import { Checkbox, RadioGroup, RadioGroupItem, Slider, Switch } from '@monarch/react';

export function Preferences() {
  return (
    <>
      <Checkbox label="Enable notifications" defaultChecked="indeterminate" />
      <Switch label="Auto-deploy preview" defaultChecked />
    </>
  );
}`,
    propsTable: [
      {
        component: 'Checkbox',
        prop: 'checked',
        type: "boolean | 'indeterminate'",
        defaultValue: 'undefined',
        description: 'Controlled check state including mixed indeterminate state.',
      },
      {
        component: 'Switch',
        prop: 'size',
        type: "'sm' | 'md'",
        defaultValue: "'md'",
        description: 'Track and thumb sizing.',
      },
      {
        component: 'RadioGroup',
        prop: 'orientation',
        type: "'vertical' | 'horizontal'",
        defaultValue: "'vertical'",
        description: 'Layout direction and aria-orientation.',
      },
      {
        component: 'Slider',
        prop: 'showValue',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Displays tabular formatted current slider value.',
      },
    ],
    accessibility: [
      'Checkbox exposes role="checkbox" and aria-checked="mixed" when indeterminate.',
      'Switch exposes role="switch" with high-contrast focus-visible rings.',
      'RadioGroup uses native <input type="radio"> for full keyboard arrow navigation and FormData support.',
    ],
    customization: {
      summary: 'Customize active highlight color and focus outlines via semantic tokens.',
      tokens: ['--mc-primary', '--mc-primary-foreground', '--mc-input', '--mc-ring'],
      code: `.brand-controls {\n  --mc-primary: #34d399;\n  --mc-primary-foreground: #021710;\n}`,
      language: 'css',
      filename: 'selection-tokens.css',
    },
    related: [
      { slug: 'input', name: 'Input' },
      { slug: 'select', name: 'Select' },
    ],
  },
  tabs: {
    slug: 'tabs',
    name: 'Tabs',
    category: 'Navigation',
    status: 'stable',
    version: '0.1.0',
    description:
      'Horizontal and vertical accessible Tabs with roving Arrow/Home/End keyboard navigation and underline/default styles.',
    renderInteractiveHero: () => <TabsHeroPreview />,
    usageCode: `import { Tabs, TabsContent, TabsList, TabsTrigger } from '@monarch/react';

export function SectionTabs() {
  return (
    <Tabs defaultValue="overview">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="metrics">Metrics</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview content</TabsContent>
      <TabsContent value="metrics">Metrics content</TabsContent>
    </Tabs>
  );
}`,
    propsTable: [
      {
        component: 'Tabs',
        prop: 'orientation',
        type: "'horizontal' | 'vertical'",
        defaultValue: "'horizontal'",
        description: 'Controls layout and ArrowLeft/Right vs ArrowUp/Down navigation.',
      },
      {
        component: 'Tabs',
        prop: 'variant',
        type: "'default' | 'underline' | 'pills'",
        defaultValue: "'default'",
        description: 'Visual tab strip presentation.',
      },
      {
        component: 'TabsContent',
        prop: 'forceMount',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Keeps inactive panels mounted in the DOM.',
      },
    ],
    accessibility: [
      'Implements WAI-ARIA Tabs pattern (role="tablist", role="tab", role="tabpanel", aria-selected, aria-controls).',
      'Supports Arrow keys, Home, and End with roving tabindex.',
    ],
    customization: {
      summary: 'Style active tab indicators via --mc-primary and --mc-surface.',
      tokens: ['--mc-primary', '--mc-surface', '--mc-muted', '--mc-border'],
      code: `[data-slot='tabs-trigger'][data-state='active'] {\n  box-shadow: 0 0 12px -4px var(--mc-glow);\n}`,
      language: 'css',
      filename: 'tabs-custom.css',
    },
    related: [
      { slug: 'accordion', name: 'Accordion' },
      { slug: 'navigation', name: 'Navigation' },
    ],
  },
  accordion: {
    slug: 'accordion',
    name: 'Accordion',
    category: 'Layout',
    status: 'stable',
    version: '0.1.0',
    description:
      'Composable single- and multi-expand Accordion disclosure primitive with ARIA region bindings.',
    renderInteractiveHero: () => (
      <ComponentPreview
        title="Accordion Disclosure"
        filename="AccordionShowcase.tsx"
        code={`<Accordion type="single" defaultValue={['tokens']}>
  <AccordionItem value="tokens">
    <AccordionTrigger>Zero-Collision CSS Layers</AccordionTrigger>
    <AccordionContent>All Monarch tokens live inside @layer monarch.tokens.</AccordionContent>
  </AccordionItem>
</Accordion>`}
      >
        <div className="w-full max-w-lg">
          <Accordion type="single" defaultValue={['tokens']}>
            <AccordionItem value="tokens">
              <AccordionTrigger>Zero-Collision CSS Layers</AccordionTrigger>
              <AccordionContent>
                All Monarch tokens live inside <code>@layer monarch.tokens</code> under the{' '}
                <code>--mc-*</code> prefix.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="ssr">
              <AccordionTrigger>SSR &amp; Next.js App Router Safe</AccordionTrigger>
              <AccordionContent>
                Interactive components include <code>&apos;use client&apos;</code> boundaries and
                never read browser globals during server rendering.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </ComponentPreview>
    ),
    usageCode: `import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@monarch/react';`,
    propsTable: [
      {
        component: 'Accordion',
        prop: 'type',
        type: "'single' | 'multiple'",
        defaultValue: "'single'",
        description: 'Allow one or multiple expanded items.',
      },
      {
        component: 'Accordion',
        prop: 'collapsible',
        type: 'boolean',
        defaultValue: 'true',
        description: 'Allows closing the last open item in single mode.',
      },
      {
        component: 'AccordionItem',
        prop: 'disabled',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Disables interaction on an item.',
      },
    ],
    accessibility: [
      'Each trigger renders inside a semantic heading with aria-expanded and aria-controls.',
      'Expanded panels expose role="region" linked via aria-labelledby.',
    ],
    customization: {
      summary: 'Tune borders, surface contrast, and chevron transition duration.',
      tokens: ['--mc-surface', '--mc-border', '--mc-primary', '--mc-motion-duration'],
      code: `[data-slot='accordion'] {\n  --mc-radius: 6px;\n}`,
      language: 'css',
      filename: 'accordion-tokens.css',
    },
    related: [
      { slug: 'tabs', name: 'Tabs' },
      { slug: 'system-panel', name: 'System Panel' },
    ],
  },
  feedback: {
    slug: 'feedback',
    name: 'Alert, Badge, Progress & States',
    category: 'Feedback',
    status: 'stable',
    version: '0.1.0',
    description:
      'Semantic Alert, Badge, Progress, Spinner, Skeleton, and EmptyState status primitives with ARIA live regions.',
    renderInteractiveHero: () => (
      <ComponentPreview
        title="Feedback & Status Primitives"
        filename="FeedbackShowcase.tsx"
        code={`<Alert variant="info"><AlertTitle>Cluster Synced</AlertTitle><AlertDescription>All replicas up to date.</AlertDescription></Alert>
<Badge variant="success" dot>Operational</Badge>
<Progress label="Index Build" value={76} showValue />`}
      >
        <div className="flex w-full max-w-lg flex-col gap-4">
          <Alert variant="info">
            <AlertTitle>Cluster Synchronized</AlertTitle>
            <AlertDescription>All 4 regional shards completed validation.</AlertDescription>
          </Alert>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary" dot>
              Active
            </Badge>
            <Badge variant="success" dot>
              Healthy
            </Badge>
            <Badge variant="warning">Degraded</Badge>
            <Badge variant="destructive">Incident</Badge>
            <Spinner size="sm" label="Syncing" />
          </div>
          <Progress label="Pipeline Progress" value={76} showValue />
          <div className="flex items-center gap-3">
            <Skeleton circle width="2.25rem" height="2.25rem" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton width="60%" height="0.75rem" />
              <Skeleton width="40%" height="0.625rem" />
            </div>
          </div>
          <EmptyState
            title="No Failed Jobs"
            description="All scheduled workflows succeeded in the last 24 hours."
          />
        </div>
      </ComponentPreview>
    ),
    usageCode: `import { Alert, AlertDescription, AlertTitle, Badge, EmptyState, Progress, Skeleton, Spinner } from '@monarch/react';`,
    propsTable: [
      {
        component: 'Alert',
        prop: 'variant',
        type: "'default' | 'info' | 'success' | 'warning' | 'destructive'",
        defaultValue: "'default'",
        description: 'Semantic tone and ARIA role.',
      },
      {
        component: 'Badge',
        prop: 'dot',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Renders a leading status indicator dot.',
      },
      {
        component: 'Progress',
        prop: 'indeterminate',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Displays continuous loading motion.',
      },
      {
        component: 'EmptyState',
        prop: 'title',
        type: 'ReactNode',
        defaultValue: 'required',
        description: 'Primary empty/error state heading.',
      },
    ],
    accessibility: [
      'Warning and destructive alerts automatically set role="alert"; informational alerts use role="status".',
      'Progress uses role="progressbar" with aria-valuemin, aria-valuemax, and aria-valuenow.',
      'Skeleton placeholders set aria-hidden="true".',
    ],
    customization: {
      summary:
        'Semantic status colors flow from --mc-success, --mc-warning, --mc-destructive, and --mc-info.',
      tokens: ['--mc-success', '--mc-warning', '--mc-destructive', '--mc-info', '--mc-primary'],
      code: `:root {\n  --mc-success: #4dffa6;\n  --mc-warning: #ffd166;\n}`,
      language: 'css',
      filename: 'status-tokens.css',
    },
    related: [
      { slug: 'toast', name: 'Toast' },
      { slug: 'card', name: 'Card & StatCard' },
    ],
  },
  toast: {
    slug: 'toast',
    name: 'Toast',
    category: 'Feedback',
    status: 'stable',
    version: '0.1.0',
    description:
      'Queueable ToastProvider, Toaster, and useToast notification system with polite/assertive ARIA live announcements.',
    renderInteractiveHero: () => (
      <ToastProvider>
        <ComponentPreview
          title="Interactive Toast Queue"
          filename="ToastShowcase.tsx"
          code={`const { toast } = useToast();
toast({ title: 'Deployment Live', description: 'Serving 100% traffic.', variant: 'success' });`}
        >
          <ToastTriggerDemo />
        </ComponentPreview>
      </ToastProvider>
    ),
    usageCode: `import { ToastProvider, useToast } from '@monarch/react';`,
    propsTable: [
      {
        component: 'ToastProvider',
        prop: 'position',
        type: "'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'",
        defaultValue: "'bottom-right'",
        description: 'Viewport corner placement.',
      },
      {
        component: 'ToastProvider',
        prop: 'maxToasts',
        type: 'number',
        defaultValue: '5',
        description: 'Maximum visible toast stack size.',
      },
      {
        component: 'toast()',
        prop: 'duration',
        type: 'number',
        defaultValue: '4500',
        description: 'Auto-dismiss timeout in ms (0 for persistent).',
      },
    ],
    accessibility: [
      'Destructive and warning toasts announce via role="alert" (aria-live="assertive"); others use role="status" (aria-live="polite").',
      'Every toast includes a keyboard-accessible dismiss button.',
    ],
    customization: {
      summary:
        'Customize z-index layering and toast surface elevation via --mc-z-toast and --mc-popover.',
      tokens: [
        '--mc-z-toast',
        '--mc-popover',
        '--mc-shadow-md',
        '--mc-success',
        '--mc-destructive',
      ],
      code: `[data-slot='toaster'] {\n  --mc-z-toast: 100;\n}`,
      language: 'css',
      filename: 'toast-tokens.css',
    },
    related: [
      { slug: 'feedback', name: 'Alert & Feedback' },
      { slug: 'dialog', name: 'Dialog' },
    ],
  },
  'system-panel': {
    slug: 'system-panel',
    name: 'System Panel & Layout',
    category: 'Monarch Signature',
    status: 'stable',
    version: '0.1.0',
    description:
      'Monarch signature SystemPanel HUD container alongside composable Box, Container, Stack, Flex, Grid, Separator, Surface, and ScrollArea primitives.',
    renderInteractiveHero: () => (
      <ComponentPreview
        title="SystemPanel & Layout Primitives"
        filename="SystemPanelShowcase.tsx"
        code={`<SystemPanel title="System Telemetry" subtitle="us-east1 · Starter Tier" status={<Badge variant="success" dot>Live</Badge>}>
  <Grid columns={2} gap="sm">
    <StatCard label="Requests/s" value="1,240" delta="+14%" trend="up" />
    <StatCard label="Error Rate" value="0.02%" delta="-0.01%" trend="down" />
  </Grid>
</SystemPanel>`}
      >
        <div className="w-full max-w-xl">
          <SystemPanel
            title="System Telemetry"
            subtitle="us-east1 · Production HUD"
            status={
              <Badge variant="success" dot>
                Live
              </Badge>
            }
          >
            <Stack gap="md">
              <Grid columns={2} gap="sm">
                <StatCard label="Throughput" value="1,240/s" delta="+14%" trend="up" />
                <StatCard label="Error Rate" value="0.02%" delta="-0.01%" trend="down" />
              </Grid>
              <Separator label="Node Diagnostics" />
              <Text size="sm" tone="muted">
                Corner brackets, diagonal hatch texture, and RTL logical properties adapt across
                Light, Dark, and High-Contrast modes automatically.
              </Text>
            </Stack>
          </SystemPanel>
        </div>
      </ComponentPreview>
    ),
    usageCode: `import { Container, Grid, Separator, Stack, Surface, SystemPanel } from '@monarch/react';`,
    propsTable: [
      {
        component: 'SystemPanel',
        prop: 'brackets',
        type: 'boolean',
        defaultValue: 'true',
        description: 'Renders geometric Monarch corner brackets.',
      },
      {
        component: 'Surface',
        prop: 'variant',
        type: "'default' | 'elevated' | 'subtle' | 'outline' | 'hud'",
        defaultValue: "'default'",
        description: 'Surface elevation and HUD styling.',
      },
      {
        component: 'Grid',
        prop: 'minItemWidth',
        type: 'string',
        defaultValue: 'undefined',
        description: 'Responsive CSS auto-fit grid column threshold.',
      },
    ],
    accessibility: [
      'ScrollArea sets tabIndex={0} so keyboard users can scroll overflow regions.',
      'Separator sets role="none" when decorative or role="separator" with aria-orientation otherwise.',
    ],
    customization: {
      summary: 'Tune HUD hatch, bracket color, and glow intensity with Monarch signature tokens.',
      tokens: ['--mc-bracket-color', '--mc-hatch', '--mc-glow', '--mc-glow-intensity', '--mc-card'],
      code: `.custom-hud {\n  --mc-bracket-color: #34d399;\n  --mc-glow-intensity: 0.7;\n}`,
      language: 'css',
      filename: 'system-panel-tokens.css',
    },
    related: [
      { slug: 'card', name: 'Card & StatCard' },
      { slug: 'typography', name: 'Typography' },
    ],
  },
  typography: {
    slug: 'typography',
    name: 'Typography',
    category: 'Typography',
    status: 'stable',
    version: '0.1.0',
    description:
      'Semantic Text, Heading, Code, Kbd, and Blockquote primitives with truncation, line-clamping, and tabular numerals.',
    renderInteractiveHero: () => (
      <ComponentPreview
        title="Typography Scale & Shortcuts"
        filename="TypographyShowcase.tsx"
        code={`<Heading level={2}>System Architecture</Heading>
<Text tone="muted">Press <Kbd keys={['Ctrl', 'K']} /> to open <Code>CommandPalette</Code>.</Text>
<Blockquote>Precision typography scales cleanly across compact and spacious densities.</Blockquote>`}
      >
        <Stack gap="sm" className="w-full max-w-lg">
          <Heading level={3}>System Architecture</Heading>
          <Text size="sm" tone="muted">
            Press <Kbd keys={['Ctrl', 'K']} /> to open <Code>CommandPalette</Code> or inspect{' '}
            <Text as="span" mono tabularNums tone="primary" weight="semibold">
              99.984%
            </Text>{' '}
            uptime.
          </Text>
          <Blockquote>
            Precision typography scales cleanly across Light, Dark, and High-Contrast modes.
          </Blockquote>
        </Stack>
      </ComponentPreview>
    ),
    usageCode: `import { Blockquote, Code, Heading, Kbd, Text } from '@monarch/react';`,
    propsTable: [
      {
        component: 'Heading',
        prop: 'level',
        type: '1 | 2 | 3 | 4 | 5 | 6',
        defaultValue: '2',
        description: 'Semantic HTML heading tag (h1..h6).',
      },
      {
        component: 'Text',
        prop: 'tone',
        type: "'default' | 'muted' | 'primary' | 'accent' | 'success' | 'warning' | 'destructive'",
        defaultValue: "'default'",
        description: 'Semantic foreground color.',
      },
      {
        component: 'Text',
        prop: 'lineClamp',
        type: '1 | 2 | 3 | 4',
        defaultValue: 'undefined',
        description: 'Multi-line ellipsis truncation.',
      },
      {
        component: 'Kbd',
        prop: 'keys',
        type: 'readonly string[]',
        defaultValue: 'undefined',
        description: 'Renders a grouped keyboard shortcut sequence.',
      },
    ],
    accessibility: [
      'Separates visual Heading size from semantic HTML heading level (h1–h6).',
      'Supports tabular numerals (mc-tabular-nums) for stable numeric dashboards.',
    ],
    customization: {
      summary: 'Customize font families and tracking via primitive typography tokens.',
      tokens: ['--mc-font-sans', '--mc-font-display', '--mc-font-mono', '--mc-tracking-tight'],
      code: `:root {\n  --mc-font-display: 'Space Grotesk', sans-serif;\n}`,
      language: 'css',
      filename: 'typography-tokens.css',
    },
    related: [
      { slug: 'system-panel', name: 'System Panel' },
      { slug: 'card', name: 'Card & StatCard' },
    ],
  },
  card: {
    slug: 'card',
    name: 'Card, StatCard & Avatar',
    category: 'Data Display',
    status: 'stable',
    version: '0.1.0',
    description:
      'Composable Card, KPI StatCard with trend indicators, and Avatar/AvatarGroup with presence indicators and initials fallback.',
    renderInteractiveHero: () => (
      <ComponentPreview
        title="Card, StatCard & AvatarGroup"
        filename="CardShowcase.tsx"
        code={`<StatCard label="Monthly Revenue" value="$148,920" delta="+18.4%" trend="up" description="vs last 30d" />
<Card>
  <CardHeader><CardTitle>On-Call Team</CardTitle></CardHeader>
  <CardContent><AvatarGroup overflowCount={4}><Avatar alt="Sung Jin-Woo" status="online" /></AvatarGroup></CardContent>
</Card>`}
      >
        <Grid columns={2} gap="md" className="w-full max-w-xl">
          <StatCard
            label="Monthly ARR"
            value="$148,920"
            delta="+18.4%"
            trend="up"
            description="vs prior 30d"
          />
          <Card>
            <CardHeader>
              <CardTitle>Active Operators</CardTitle>
              <CardDescription>Primary incident responders</CardDescription>
            </CardHeader>
            <CardContent>
              <AvatarGroup overflowCount={4}>
                <Avatar alt="Sung Jin-Woo" status="online" />
                <Avatar alt="Cha Hae-In" status="away" />
                <Avatar alt="Choi Jong-In" status="busy" />
              </AvatarGroup>
            </CardContent>
            <CardFooter>
              <Button variant="outline" size="xs">
                Manage Roster
              </Button>
            </CardFooter>
          </Card>
        </Grid>
      </ComponentPreview>
    ),
    usageCode: `import { Avatar, AvatarGroup, Card, CardContent, CardHeader, CardTitle, StatCard } from '@monarch/react';`,
    propsTable: [
      {
        component: 'Card',
        prop: 'variant',
        type: "'default' | 'elevated' | 'outline' | 'hud'",
        defaultValue: "'default'",
        description: 'Visual elevation and HUD bracket style.',
      },
      {
        component: 'StatCard',
        prop: 'trend',
        type: "'up' | 'down' | 'neutral'",
        defaultValue: "'neutral'",
        description: 'Color and directional trend icon.',
      },
      {
        component: 'Avatar',
        prop: 'status',
        type: "'online' | 'busy' | 'away' | 'offline'",
        defaultValue: 'undefined',
        description: 'Optional presence indicator badge.',
      },
    ],
    accessibility: [
      'CardTitle renders a styled div rather than forcing a hardcoded heading level so consumers preserve document heading order.',
      'Avatar exposes role="img" with accessible name and presence status.',
    ],
    customization: {
      summary:
        'Override card surfaces and elevation shadows cleanly with --mc-card and --mc-shadow-md.',
      tokens: ['--mc-card', '--mc-card-foreground', '--mc-surface-elevated', '--mc-shadow-md'],
      code: `[data-slot='card'] {\n  --mc-radius: 6px;\n}`,
      language: 'css',
      filename: 'card-tokens.css',
    },
    related: [
      { slug: 'system-panel', name: 'System Panel' },
      { slug: 'data-table', name: 'DataTable' },
    ],
  },
  navigation: {
    slug: 'navigation',
    name: 'Breadcrumb, Pagination & Stepper',
    category: 'Navigation',
    status: 'stable',
    version: '0.1.0',
    description:
      'Accessible Breadcrumb, Pagination, and horizontal/vertical Stepper workflow navigation primitives.',
    renderInteractiveHero: () => <NavigationDemo />,
    usageCode: `import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, Pagination, Stepper } from '@monarch/react';`,
    propsTable: [
      {
        component: 'Pagination',
        prop: 'page',
        type: 'number',
        defaultValue: 'required',
        description: 'Current 1-indexed active page.',
      },
      {
        component: 'Pagination',
        prop: 'totalPages',
        type: 'number',
        defaultValue: 'required',
        description: 'Total number of available pages.',
      },
      {
        component: 'Stepper',
        prop: 'activeStep',
        type: 'number',
        defaultValue: '0',
        description: 'Current 0-indexed workflow step.',
      },
    ],
    accessibility: [
      'Breadcrumb and Pagination expose dedicated <nav aria-label="..."> landmarks with aria-current="page".',
      'Stepper marks the current item with aria-current="step".',
    ],
    customization: {
      summary: 'Style active pagination and step indicators with --mc-primary and --mc-success.',
      tokens: ['--mc-primary', '--mc-primary-foreground', '--mc-success', '--mc-border'],
      code: `[data-slot='pagination-button'][data-active='true'] {\n  box-shadow: 0 0 12px -4px var(--mc-glow);\n}`,
      language: 'css',
      filename: 'navigation-tokens.css',
    },
    related: [
      { slug: 'tabs', name: 'Tabs' },
      { slug: 'data-table', name: 'DataTable' },
    ],
  },
  command: {
    slug: 'command',
    name: 'Command, Drawer & Tooltip',
    category: 'Overlays',
    status: 'stable',
    version: '0.1.0',
    description:
      'Keyboard-driven searchable Command palette, multi-side Top-Layer Drawer/Sheet, and accessible Tooltip overlay primitives.',
    renderInteractiveHero: () => <CommandAndDrawerDemo />,
    usageCode: `import { Command, CommandGroup, CommandInput, CommandItem, CommandList, Drawer, Tooltip } from '@monarch/react';`,
    propsTable: [
      {
        component: 'CommandItem',
        prop: 'onSelect',
        type: '(value: string) => void',
        defaultValue: 'undefined',
        description: 'Invoked via click or Enter key.',
      },
      {
        component: 'DrawerContent',
        prop: 'side',
        type: "'right' | 'left' | 'top' | 'bottom'",
        defaultValue: "'right'",
        description: 'Edge anchoring for Sheet/BottomSheet layouts.',
      },
      {
        component: 'Tooltip',
        prop: 'side',
        type: "'top' | 'bottom' | 'left' | 'right'",
        defaultValue: "'top'",
        description: 'Preferred floating tooltip edge.',
      },
    ],
    accessibility: [
      'CommandInput uses role="combobox" paired with role="listbox" and ArrowUp/ArrowDown/Enter keyboard selection.',
      'Drawer leverages native <dialog>.showModal() with backdrop click, Escape dismissal, and trigger focus restoration.',
      'Tooltip activates on hover and keyboard focus and dismisses cleanly on Escape.',
    ],
    customization: {
      summary: 'Overlay surfaces inherit --mc-popover, --mc-overlay, and --mc-bracket-color.',
      tokens: ['--mc-popover', '--mc-overlay', '--mc-bracket-color', '--mc-z-tooltip'],
      code: `[data-slot='drawer-content'] {\n  --mc-overlay: rgba(4, 8, 16, 0.8);\n}`,
      language: 'css',
      filename: 'overlay-tokens.css',
    },
    related: [
      { slug: 'dialog', name: 'Dialog' },
      { slug: 'popover', name: 'Popover' },
    ],
  },
  'data-table': {
    slug: 'data-table',
    name: 'Table & Enterprise DataTable',
    category: 'Data Display',
    status: 'stable',
    version: '0.1.0',
    description:
      'Semantic Table primitives and typed generic DataTable with sorting, search, pagination, row selection, bulk actions, column visibility, density toggle, expandable rows, and formula-safe CSV export.',
    renderInteractiveHero: () => <DataTableDemo />,
    usageCode: `import { DataTable, type DataTableColumn } from '@monarch/react';

const columns: readonly DataTableColumn<Row>[] = [
  { id: 'name', header: 'Name', accessor: (r) => r.name, sortable: true },
];

export function RecordsGrid({ rows }: { readonly rows: readonly Row[] }) {
  return <DataTable data={rows} columns={columns} getRowId={(r) => r.id} selectable />;
}`,
    propsTable: [
      {
        component: 'DataTable',
        prop: 'columns',
        type: 'readonly DataTableColumn<T>[]',
        defaultValue: 'required',
        description: 'Typed column definitions with optional custom cell renderers.',
      },
      {
        component: 'DataTable',
        prop: 'selectable',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Enables row selection checkboxes and bulk actions bar.',
      },
      {
        component: 'DataTable',
        prop: 'renderExpandedRow',
        type: '(row: T) => ReactNode',
        defaultValue: 'undefined',
        description: 'Renders inline expandable row details.',
      },
      {
        component: 'DataTable',
        prop: 'enableCsvExport',
        type: 'boolean',
        defaultValue: 'true',
        description: 'Exports visible or selected rows with spreadsheet formula neutralization.',
      },
      {
        component: 'DataTable',
        prop: 'density',
        type: "'compact' | 'comfortable' | 'spacious'",
        defaultValue: "'comfortable'",
        description: 'Initial row padding density.',
      },
    ],
    accessibility: [
      'Uses semantic <table>, <thead>, <tbody>, <th>, and aria-sort="ascending | descending" on sortable headers.',
      'Selection checkboxes and row expansion buttons include descriptive aria-label and aria-expanded states.',
      'CSV export sanitizes leading =, +, -, @ characters to prevent spreadsheet formula injection.',
    ],
    customization: {
      summary:
        'Density modes adjust cell padding automatically via --mc-space-control-x and --mc-space-control-y.',
      tokens: [
        '--mc-surface',
        '--mc-muted',
        '--mc-border',
        '--mc-space-control-x',
        '--mc-space-control-y',
      ],
      code: `[data-slot='data-table'] {\n  --mc-space-control-y: 0.375rem;\n}`,
      language: 'css',
      filename: 'data-table-tokens.css',
    },
    related: [
      { slug: 'card', name: 'Card & StatCard' },
      { slug: 'navigation', name: 'Pagination' },
    ],
  },
};
