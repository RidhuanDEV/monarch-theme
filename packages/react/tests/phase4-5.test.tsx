import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  AreaChart,
  BarChart,
  ChartContainer,
  ChatInterface,
  Combobox,
  computeVirtualWindow,
  DataTable,
  DatePicker,
  DonutChart,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  FileUpload,
  GaugeChart,
  KanbanBoard,
  LineChart,
  MonarchProvider,
  NumberInput,
  OtpInput,
  PermissionMatrix,
  Sparkline,
  TagInput,
  TerminalViewer,
  Timeline,
  type DataTableColumn,
} from '../src/index.js';

afterEach(() => {
  cleanup();
});

describe('@monarch/react Phase 4 & 5 — Virtualization, Charts, Advanced Forms & Enterprise Suite', () => {
  it('computes accurate windowed slices for 100,000 rows and renders virtualized DataTable', () => {
    const win = computeVirtualWindow(100_000, 40_000, 400, 40, 6);
    expect(win.startIndex).toBe(994);
    expect(win.endIndex).toBe(1016);
    expect(win.paddingTop).toBe(994 * 40);

    const rows = Array.from({ length: 1_000 }, (_, i) => ({
      id: `r-${String(i)}`,
      name: `Service ${String(i)}`,
    }));
    const cols: readonly DataTableColumn<{ readonly id: string; readonly name: string }>[] = [
      { id: 'name', header: 'Name', accessor: (r) => r.name, sortable: true },
    ];

    render(
      <MonarchProvider>
        <DataTable
          data={rows}
          columns={cols}
          getRowId={(r) => r.id}
          virtualized
          viewportHeight={240}
          rowHeight={40}
        />
      </MonarchProvider>,
    );

    expect(screen.getByText(/1000 total rows \(virtualized\)/)).toBeTruthy();
  });

  it('renders Charts suite and toggles WCAG accessible data table view', async () => {
    const user = userEvent.setup();
    const labels = ['Jan', 'Feb', 'Mar'];
    const series = [
      { id: 'rev', label: 'Revenue', values: [120, 180, 240] },
      { id: 'cost', label: 'Cost', values: [80, 95, 110] },
    ];

    const { container } = render(
      <MonarchProvider>
        <main>
          <ChartContainer title="Monthly Telemetry" labels={labels} series={series}>
            <LineChart
              labels={labels}
              series={series}
              threshold={{ value: 200, label: 'Target' }}
            />
          </ChartContainer>
          <AreaChart labels={labels} series={series} />
          <BarChart labels={labels} series={series} stacked />
          <DonutChart
            centerLabel="Traffic"
            centerValue="100%"
            segments={[
              { id: 'a', label: 'API', value: 65 },
              { id: 'b', label: 'Web', value: 35 },
            ]}
          />
          <Sparkline values={[10, 18, 14, 24, 30]} label="Latency sparkline" />
          <GaugeChart value={74} label="CPU Load" />
        </main>
      </MonarchProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Table' }));
    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.getByRole('cell', { name: '240' })).toBeTruthy();

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it('supports Combobox, TagInput, locale NumberInput (IDR), OtpInput, DatePicker, FileUpload, and DropdownMenu', async () => {
    const user = userEvent.setup();
    const onCompleteOtp = vi.fn();
    const onMenuAction = vi.fn();

    render(
      <MonarchProvider>
        <Combobox
          aria-label="Regions"
          multiple
          creatable
          options={[
            { value: 'us-east1', label: 'US East' },
            { value: 'asia-southeast1', label: 'Singapore' },
          ]}
        />
        <TagInput aria-label="Service tags" defaultValue={['prod']} />
        <NumberInput
          aria-label="Budget"
          defaultValue={50000}
          step={5000}
          locale="id-ID"
          currency="IDR"
        />
        <OtpInput length={4} onComplete={onCompleteOtp} />
        <DatePicker placeholder="Choose deadline" />
        <FileUpload accept={['.json']} maxSizeBytes={1024 * 1024} />
        <DropdownMenu>
          <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={onMenuAction}>Deploy</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </MonarchProvider>,
    );

    const combo = screen.getByRole('combobox', { name: 'Regions' });
    await user.click(combo);
    await user.click(screen.getByRole('option', { name: 'US East' }));
    expect(screen.getByRole('button', { name: 'Remove US East' })).toBeTruthy();

    const tagInput = screen.getByLabelText('Service tags');
    await user.type(tagInput, 'canary{Enter}');
    expect(screen.getByRole('button', { name: 'Remove tag canary' })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Increase value' }));
    expect(screen.getByText(/55\.000/)).toBeTruthy();

    await user.type(screen.getByLabelText('Digit 1 of 4'), '1234');
    expect(onCompleteOtp).toHaveBeenCalledWith('1234');

    await user.click(screen.getByRole('button', { name: 'Actions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Deploy' }));
    expect(onMenuAction).toHaveBeenCalledTimes(1);
  });

  it('supports KanbanBoard keyboard move, PermissionMatrix toggle, TerminalViewer filtering, Timeline, and AI ChatInterface', async () => {
    const user = userEvent.setup();
    const onMove = vi.fn();
    const onToggleGrant = vi.fn();
    const onSend = vi.fn();

    const { container } = render(
      <MonarchProvider>
        <main>
          <KanbanBoard
            columns={[
              { id: 'todo', title: 'Backlog' },
              { id: 'done', title: 'Done' },
            ]}
            cards={[{ id: 'c1', columnId: 'todo', title: 'Ship Charts', priority: 'high' }]}
            onCardMove={onMove}
          />
          <PermissionMatrix
            roles={[{ id: 'admin', name: 'Admin' }]}
            permissions={[{ id: 'deploy', label: 'Deploy Services', scope: 'run.services.update' }]}
            grants={{ admin: ['deploy'] }}
            onToggleGrant={onToggleGrant}
          />
          <Timeline
            items={[
              {
                id: 't1',
                title: 'Release v0.2',
                timestamp: '2m ago',
                actor: 'CI Bot',
                tone: 'success',
              },
            ]}
          />
          <TerminalViewer
            logs={[
              {
                id: 'l1',
                timestamp: '08:00:01',
                level: 'info',
                source: 'api',
                message: 'Ready on :8080',
              },
              {
                id: 'l2',
                timestamp: '08:00:02',
                level: 'error',
                source: 'db',
                message: 'Timeout reached',
              },
            ]}
          />
          <ChatInterface
            tokenUsage={{ used: 1200, limit: 8000 }}
            messages={[
              {
                id: 'm1',
                role: 'assistant',
                content: 'Cluster status verified.',
                citations: ['run-metrics'],
                toolCalls: [
                  { id: 'tc1', name: 'checkHealth', status: 'completed', summary: '200 OK' },
                ],
              },
            ]}
            onSend={onSend}
          />
        </main>
      </MonarchProvider>,
    );

    await user.selectOptions(screen.getByLabelText('Move Ship Charts to column'), 'done');
    expect(onMove).toHaveBeenCalledWith('c1', 'done');

    await user.click(screen.getByRole('checkbox', { name: 'Admin: Deploy Services' }));
    expect(onToggleGrant).toHaveBeenCalledWith('admin', 'deploy', false);

    await user.selectOptions(screen.getByLabelText('Log level filter'), 'error');
    expect(screen.getByText('Timeout reached')).toBeTruthy();
    expect(screen.queryByText('Ready on :8080')).toBeNull();

    await user.type(screen.getByLabelText('Message prompt'), 'Check latency{Enter}');
    expect(onSend).toHaveBeenCalledWith('Check latency');

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
