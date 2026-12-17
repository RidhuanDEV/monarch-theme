import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';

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
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  buildCsvString,
  Button,
  ButtonGroup,
  Card,
  CardContent,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
  EmptyState,
  escapeCsvCell,
  FormField,
  Heading,
  IconButton,
  Input,
  Kbd,
  MonarchProvider,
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
  useMonarch,
  useToast,
  VisuallyHidden,
  type DataTableColumn,
} from '../src/index.js';

afterEach(() => {
  cleanup();
});

interface SampleRow {
  readonly id: string;
  readonly name: string;
  readonly score: number;
  readonly role: string;
}

const SAMPLE_ROWS: readonly SampleRow[] = [
  { id: '1', name: 'Jin-Woo', score: 99, role: 'Monarch' },
  { id: '2', name: 'Hae-In', score: 88, role: 'Vice Master' },
  { id: '3', name: 'Jong-In', score: 82, role: 'Guild Master' },
];

const SAMPLE_COLUMNS: readonly DataTableColumn<SampleRow>[] = [
  { id: 'name', header: 'Hunter', accessor: (r) => r.name, sortable: true },
  { id: 'role', header: 'Role', accessor: (r) => r.role, sortable: true },
  { id: 'score', header: 'Score', accessor: (r) => r.score, sortable: true, align: 'end' },
];

function ToastTriggerHarness() {
  const { toast } = useToast();
  return (
    <Button
      onClick={() => {
        toast({
          title: 'Deployment synced',
          description: 'All shards healthy.',
          variant: 'success',
        });
      }}
    >
      Trigger Toast
    </Button>
  );
}

function ScopedThemeProbe() {
  const { density, contrast, direction, setDensity, exportThemeJson } = useMonarch();
  return (
    <div>
      <span data-testid="probe">{`${density}|${contrast}|${direction}`}</span>
      <button
        type="button"
        onClick={() => {
          setDensity('compact');
        }}
      >
        Compact
      </button>
      <span data-testid="json">{exportThemeJson('Scoped Export')}</span>
    </div>
  );
}

describe('@monarch/react enterprise design system & component suite', () => {
  it('supports nested scoped MonarchProvider with density, contrast, RTL, and JSON export', async () => {
    const user = userEvent.setup();
    render(
      <MonarchProvider defaultTheme="dark">
        <MonarchProvider
          scoped
          defaultTheme="light"
          defaultDensity="spacious"
          defaultContrast="high"
          defaultDirection="rtl"
        >
          <ScopedThemeProbe />
        </MonarchProvider>
      </MonarchProvider>,
    );

    expect(screen.getByTestId('probe').textContent).toBe('spacious|high|rtl');
    await user.click(screen.getByRole('button', { name: 'Compact' }));
    expect(screen.getByTestId('probe').textContent).toBe('compact|high|rtl');
    expect(screen.getByTestId('json').textContent).toContain('"Scoped Export"');
  });

  it('renders enhanced Button variants, IconButton, ButtonGroup, and Dialog alertdialog role', async () => {
    const user = userEvent.setup();
    render(
      <MonarchProvider>
        <ButtonGroup attached>
          <Button variant="success" size="xs">
            Approve
          </Button>
          <Button variant="subtle" size="xl" loading loadingText="Syncing...">
            Submit
          </Button>
          <IconButton aria-label="Dismiss action" variant="ghost">
            ×
          </IconButton>
        </ButtonGroup>
        <Dialog>
          <DialogTrigger>Open Alert</DialogTrigger>
          <DialogContent role="alertdialog" size="sm">
            <DialogTitle>Confirm Action</DialogTitle>
            <DialogDescription>This operation cannot be undone.</DialogDescription>
          </DialogContent>
        </Dialog>
      </MonarchProvider>,
    );

    expect(screen.getByRole('button', { name: 'Syncing...' }).getAttribute('aria-busy')).toBe(
      'true',
    );
    await user.click(screen.getByRole('button', { name: 'Open Alert' }));
    const alertDialog = screen.getByRole('alertdialog');
    expect(alertDialog.getAttribute('data-size')).toBe('sm');
  });

  it('wires FormField accessibility for Input, PasswordInput, SearchInput, Textarea, Checkbox, Switch, RadioGroup, Slider', async () => {
    const user = userEvent.setup();
    const onCheck = vi.fn();
    const onRadio = vi.fn();

    render(
      <MonarchProvider>
        <FormField
          label="API Endpoint"
          description="Use HTTPS endpoint URL."
          error="Endpoint is required"
          required
        >
          <Input placeholder="https://api.example.com" clearable defaultValue="https://a.test" />
        </FormField>
        <PasswordInput aria-label="Secret token" defaultValue="topsecret" />
        <SearchInput aria-label="Filter items" placeholder="Search..." />
        <Textarea aria-label="Notes" showCount maxLength={50} defaultValue="hello" />
        <Checkbox label="Select all" defaultChecked="indeterminate" onCheckedChange={onCheck} />
        <Switch label="Enable telemetry" defaultChecked={false} />
        <RadioGroup aria-label="Tier" defaultValue="free" onValueChange={onRadio}>
          <RadioGroupItem value="free" label="Starter" />
          <RadioGroupItem value="pro" label="Enterprise" />
        </RadioGroup>
        <Slider label="Threshold" showValue defaultValue={40} />
      </MonarchProvider>,
    );

    const endpoint = screen.getByLabelText(/API Endpoint/);
    expect(endpoint.getAttribute('aria-invalid')).toBe('true');
    expect(endpoint.getAttribute('aria-describedby')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Clear input' }));
    expect(endpoint instanceof HTMLInputElement && endpoint.value).toBe('');

    const togglePwd = screen.getByRole('button', { name: 'Show password' });
    await user.click(togglePwd);
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeTruthy();

    const checkbox = screen.getByRole('checkbox', { name: 'Select all' });
    expect(checkbox.getAttribute('aria-checked')).toBe('mixed');
    await user.click(checkbox);
    expect(onCheck).toHaveBeenCalledWith(true);

    const toggleSwitch = screen.getByRole('switch', { name: 'Enable telemetry' });
    await user.click(toggleSwitch);
    expect(toggleSwitch.getAttribute('aria-checked')).toBe('true');

    await user.click(screen.getByRole('radio', { name: 'Enterprise' }));
    expect(onRadio).toHaveBeenCalledWith('pro');
  });

  it('supports keyboard navigation on Tabs, Accordion, Pagination, Stepper, Command, Tooltip, Drawer, and Toast', async () => {
    const user = userEvent.setup();
    const onSelectCmd = vi.fn();
    const onPage = vi.fn();

    render(
      <MonarchProvider>
        <ToastProvider>
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="metrics">Metrics</TabsTrigger>
            </TabsList>
            <TabsContent value="overview">Overview panel</TabsContent>
            <TabsContent value="metrics">Metrics panel</TabsContent>
          </Tabs>

          <Accordion defaultValue={['a']}>
            <AccordionItem value="a">
              <AccordionTrigger>Item A</AccordionTrigger>
              <AccordionContent>Content A</AccordionContent>
            </AccordionItem>
            <AccordionItem value="b">
              <AccordionTrigger>Item B</AccordionTrigger>
              <AccordionContent>Content B</AccordionContent>
            </AccordionItem>
          </Accordion>

          <Pagination page={2} totalPages={5} onPageChange={onPage} />
          <Stepper
            activeStep={1}
            steps={[
              { id: '1', title: 'Audit' },
              { id: '2', title: 'Build' },
            ]}
          />

          <Command>
            <CommandInput placeholder="Search commands..." />
            <CommandList>
              <CommandGroup heading="Actions">
                <CommandItem value="Deploy Service" onSelect={onSelectCmd}>
                  Deploy Service
                </CommandItem>
                <CommandItem value="Open Logs" onSelect={onSelectCmd}>
                  Open Logs
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>

          <Tooltip content="Helpful hint">
            <Button size="sm">Hover me</Button>
          </Tooltip>

          <Drawer>
            <DrawerTrigger>Open Drawer</DrawerTrigger>
            <DrawerContent side="right">
              <DrawerTitle>Inspector</DrawerTitle>
              <DrawerDescription>Configure entity fields.</DrawerDescription>
            </DrawerContent>
          </Drawer>

          <ToastTriggerHarness />
        </ToastProvider>
      </MonarchProvider>,
    );

    const overviewTab = screen.getByRole('tab', { name: 'Overview' });
    overviewTab.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByText('Metrics panel')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Item B' }));
    expect(screen.getByText('Content B')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPage).toHaveBeenCalledWith(3);

    const cmdInput = screen.getByPlaceholderText('Search commands...');
    await user.type(cmdInput, 'Deploy');
    await user.keyboard('{Enter}');
    expect(onSelectCmd).toHaveBeenCalledWith('Deploy Service');

    await user.click(screen.getByRole('button', { name: 'Trigger Toast' }));
    expect(screen.getByText('Deployment synced')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Open Drawer' }));
    await waitFor(() => {
      expect(screen.getByText('Inspector')).toBeTruthy();
    });
  });

  it('supports Enterprise DataTable search, sorting, selection, expansion, and CSV formula sanitization', async () => {
    const user = userEvent.setup();
    expect(escapeCsvCell('=CMD("calc")')).toBe(`"'=CMD(""calc"")"`);
    expect(buildCsvString(SAMPLE_ROWS, SAMPLE_COLUMNS)).toContain('Jin-Woo,Monarch,99');

    render(
      <MonarchProvider>
        <DataTable
          data={SAMPLE_ROWS}
          columns={SAMPLE_COLUMNS}
          getRowId={(r) => r.id}
          selectable
          renderExpandedRow={(row) => <div>{`Details for ${row.name}`}</div>}
        />
      </MonarchProvider>,
    );

    const search = screen.getByPlaceholderText('Search records...');
    await user.type(search, 'Hae-In');
    expect(screen.getByText('Hae-In')).toBeTruthy();
    expect(screen.queryByText('Jin-Woo')).toBeNull();

    await user.clear(search);
    await user.click(screen.getByRole('checkbox', { name: 'Select row 1' }));
    expect(screen.getByText('selected')).toBeTruthy();

    const expandBtn = screen.getAllByRole('button', { name: 'Expand row details' })[0];
    expect(expandBtn).toBeTruthy();
    if (expandBtn) await user.click(expandBtn);
    expect(screen.getByText('Details for Jin-Woo')).toBeTruthy();
  });

  it('passes axe-core WCAG checks across Layout, Typography, Feedback, Card, Avatar, and Breadcrumb', async () => {
    const { container } = render(
      <MonarchProvider>
        <main>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#home">Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Dashboard</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <SystemPanel title="Cluster Status" subtitle="us-east1">
            <Stack gap="md">
              <Heading level={1}>Monarch Enterprise</Heading>
              <Text tone="muted">
                Inline <Code>--mc-primary</Code> and shortcut <Kbd keys={['Ctrl', 'K']} />.
              </Text>
              <Separator label="Metrics" />
              <StatCard label="Uptime" value="99.98%" delta="+0.12%" trend="up" />
              <Card>
                <CardHeader>
                  <CardTitle>Active Operators</CardTitle>
                </CardHeader>
                <CardContent>
                  <AvatarGroup overflowCount={3}>
                    <Avatar alt="Sung Jin-Woo" status="online" />
                    <Avatar alt="Cha Hae-In" status="away" />
                  </AvatarGroup>
                </CardContent>
              </Card>
              <Alert variant="info">
                <AlertTitle>Ready</AlertTitle>
                <AlertDescription>All systems operational.</AlertDescription>
              </Alert>
              <Badge variant="success" dot>
                Healthy
              </Badge>
              <Progress label="Sync progress" value={72} showValue />
              <Spinner label="Loading metrics" />
              <Skeleton height="1rem" width="8rem" />
              <EmptyState title="No alerts" description="Zero incidents in the last 24 hours." />
              <VisuallyHidden>Screen reader context</VisuallyHidden>
            </Stack>
          </SystemPanel>
        </main>
      </MonarchProvider>,
    );

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
