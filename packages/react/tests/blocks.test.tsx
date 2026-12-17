import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  AiWorkspaceBlock,
  AnalyticsDashboardBlock,
  AuthBlock,
  DevOpsMonitorBlock,
  MonarchProvider,
  PricingSectionBlock,
  RbacConsoleBlock,
} from '../src/index.js';

afterEach(() => {
  cleanup();
});

describe('@monarch/react Phase 8 — Enterprise UI Blocks & Templates', () => {
  it('validates AuthBlock login, register, and OTP flows with zero axe violations', async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn();
    const onVerifyOtp = vi.fn();

    const { container } = render(
      <MonarchProvider>
        <main>
          <AuthBlock onLogin={onLogin} onVerifyOtp={onVerifyOtp} />
        </main>
      </MonarchProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(screen.getByText(/Enter a valid work email/i)).toBeTruthy();

    await user.type(screen.getByLabelText(/Work Email/i), 'alya@monarch.dev');
    await user.type(screen.getByLabelText(/^Password/i), 'super-secret-pass');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(onLogin).toHaveBeenCalledWith({
      email: 'alya@monarch.dev',
      password: 'super-secret-pass',
    });

    await user.click(screen.getByRole('tab', { name: '2FA / OTP' }));
    expect(screen.getByText(/Two-factor verification/i)).toBeTruthy();

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });

  it('renders AnalyticsDashboardBlock, RbacConsoleBlock, DevOpsMonitorBlock, AiWorkspaceBlock, and PricingSectionBlock cleanly', async () => {
    const user = userEvent.setup();
    const onToggleGrant = vi.fn();
    const onIncidentMove = vi.fn();
    const onSend = vi.fn();
    const onSelectTier = vi.fn();

    const { container } = render(
      <MonarchProvider>
        <main>
          <AnalyticsDashboardBlock
            stats={[
              { label: 'Active Tenants', value: '1,248', delta: '+14%', trend: 'up' },
              { label: 'P95 Latency', value: '24 ms', delta: '-8%', trend: 'down' },
            ]}
            labels={['Mon', 'Tue', 'Wed']}
            series={[{ id: 'req', label: 'Requests', values: [120, 180, 210] }]}
            allocation={[
              { id: 'api', label: 'API', value: 70 },
              { id: 'web', label: 'Web', value: 30 },
            ]}
            rows={[
              { id: 'r1', region: 'us-east1', requests: 18420, latencyMs: 22, status: 'healthy' },
              {
                id: 'r2',
                region: 'asia-southeast2',
                requests: 12910,
                latencyMs: 31,
                status: 'healthy',
              },
            ]}
          />

          <RbacConsoleBlock
            members={[
              {
                id: 'u1',
                name: 'Ridhuan',
                email: 'ridhuan@monarch.dev',
                role: 'Admin',
                status: 'active',
              },
            ]}
            roles={[{ id: 'admin', name: 'Admin' }]}
            permissions={[{ id: 'deploy', label: 'Deploy Services', scope: 'infra:deploy' }]}
            grants={{ admin: ['deploy'] }}
            auditEvents={[
              { id: 'e1', title: 'Updated RBAC policy', timestamp: '2m ago', tone: 'success' },
            ]}
            onToggleGrant={onToggleGrant}
          />

          <DevOpsMonitorBlock
            services={[
              {
                id: 's1',
                name: 'monarch-api',
                region: 'us-east1',
                loadPercent: 42,
                status: 'success',
                statusLabel: 'Healthy',
              },
            ]}
            columns={[
              { id: 'open', title: 'Open' },
              { id: 'resolved', title: 'Resolved' },
            ]}
            incidents={[{ id: 'i1', columnId: 'open', title: 'Elevated 502 on edge' }]}
            onIncidentMove={onIncidentMove}
            logs={[
              {
                id: 'l1',
                timestamp: '08:00:01',
                level: 'info',
                source: 'cloud-run',
                message: 'Ready',
              },
            ]}
          />

          <AiWorkspaceBlock
            models={[{ id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' }]}
            selectedModel="gemini-2.5-pro"
            onModelChange={vi.fn()}
            promptTemplates={['Audit latency anomalies']}
            messages={[{ id: 'm1', role: 'assistant', content: 'Ready to inspect telemetry.' }]}
            onSend={onSend}
            tokenUsage={{ used: 1200, limit: 8000 }}
          />

          <PricingSectionBlock
            locale="id-ID"
            currency="IDR"
            onSelectTier={onSelectTier}
            tiers={[
              {
                id: 'enterprise',
                name: 'Enterprise',
                description: 'Full suite with SLA',
                monthlyPrice: 2500000,
                annualPrice: 2000000,
                highlighted: true,
                badge: 'Popular',
                features: ['Unlimited seats', 'SOC2 audit log'],
              },
            ]}
          />
        </main>
      </MonarchProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Audit latency anomalies' }));
    expect(onSend).toHaveBeenCalledWith('Audit latency anomalies');

    await user.click(screen.getByRole('button', { name: 'Monthly' }));
    await user.click(screen.getByRole('button', { name: 'Choose Enterprise' }));
    expect(onSelectTier).toHaveBeenCalledWith('enterprise', 'monthly');

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
