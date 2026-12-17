'use client';

import { Download, Table2 } from 'lucide-react';
import { useState, type HTMLAttributes, type ReactNode } from 'react';

import { cn } from '../lib/cn.js';
import { escapeCsvCell } from './data-table.js';

export interface ChartSeries {
  readonly id: string;
  readonly label: string;
  readonly values: readonly number[];
  readonly colorToken?: string;
}

export interface ChartContainerProps extends HTMLAttributes<HTMLDivElement> {
  readonly title: string;
  readonly subtitle?: string;
  readonly labels: readonly string[];
  readonly series: readonly ChartSeries[];
  readonly loading?: boolean;
  readonly emptyMessage?: string;
  readonly enableTableToggle?: boolean;
  readonly enableCsvExport?: boolean;
  readonly children: ReactNode;
}

const DEFAULT_CHART_TOKENS = [
  'var(--mc-chart-1)',
  'var(--mc-chart-2)',
  'var(--mc-chart-3)',
  'var(--mc-chart-4)',
  'var(--mc-chart-5)',
  'var(--mc-chart-6)',
  'var(--mc-chart-7)',
  'var(--mc-chart-8)',
] as const;

export function getChartSeriesColor(index: number, custom?: string): string {
  return custom ?? DEFAULT_CHART_TOKENS[index % DEFAULT_CHART_TOKENS.length] ?? 'var(--mc-primary)';
}

/**
 * Shared accessible ChartContainer providing Monarch theming, legend, empty/loading states,
 * CSV export, and a built-in WCAG 2.2 AA textual data table toggle.
 */
export function ChartContainer({
  title,
  subtitle,
  labels,
  series,
  loading = false,
  emptyMessage = 'No data available for this period.',
  enableTableToggle = true,
  enableCsvExport = true,
  className,
  children,
  ...props
}: ChartContainerProps) {
  const [showTable, setShowTable] = useState(false);
  const isEmpty = labels.length === 0 || series.length === 0;

  const handleCsv = (): void => {
    const header = ['Label', ...series.map((s) => s.label)].map(escapeCsvCell).join(',');
    const rows = labels.map((lbl, i) =>
      [lbl, ...series.map((s) => s.values[i] ?? 0)].map(escapeCsvCell).join(','),
    );
    const csv = [header, ...rows].join('\n');
    if (typeof window === 'undefined' || typeof Blob === 'undefined') return;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-label={title} data-slot="chart-card" className={cn(className)} {...props}>
      <div data-slot="chart-header">
        <div>
          <div data-slot="chart-title">{title}</div>
          {subtitle ? <div data-slot="chart-subtitle">{subtitle}</div> : null}
        </div>
        <div data-slot="chart-actions">
          {enableTableToggle && !isEmpty ? (
            <button
              type="button"
              aria-pressed={showTable}
              data-slot="data-table-toolbtn"
              onClick={() => {
                setShowTable((prev) => !prev);
              }}
            >
              <Table2 aria-hidden="true" size={13} />
              <span>{showTable ? 'Chart' : 'Table'}</span>
            </button>
          ) : null}
          {enableCsvExport && !isEmpty ? (
            <button type="button" data-slot="data-table-toolbtn" onClick={handleCsv}>
              <Download aria-hidden="true" size={13} />
              <span>CSV</span>
            </button>
          ) : null}
        </div>
      </div>

      {series.length > 0 ? (
        <div data-slot="chart-legend" role="list" aria-label="Chart legend">
          {series.map((item, idx) => (
            <span key={item.id} role="listitem" data-slot="chart-legend-item">
              <span
                aria-hidden="true"
                data-slot="chart-legend-swatch"
                style={{ backgroundColor: getChartSeriesColor(idx, item.colorToken) }}
              />
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      ) : null}

      {loading ? (
        <div data-slot="chart-state">Loading visualization...</div>
      ) : isEmpty ? (
        <div data-slot="chart-state">{emptyMessage}</div>
      ) : showTable ? (
        <div data-slot="table-container">
          <table data-slot="table">
            <thead data-slot="table-header">
              <tr data-slot="table-row">
                <th data-slot="table-head">Label</th>
                {series.map((s) => (
                  <th key={s.id} data-slot="table-head" data-align="end">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody data-slot="table-body">
              {labels.map((lbl, rowIdx) => (
                <tr key={`${lbl}-${String(rowIdx)}`} data-slot="table-row">
                  <td data-slot="table-cell">{lbl}</td>
                  {series.map((s) => (
                    <td
                      key={s.id}
                      data-slot="table-cell"
                      data-align="end"
                      className="mc-tabular-nums"
                    >
                      {String(s.values[rowIdx] ?? 0)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div data-slot="chart-canvas">{children}</div>
      )}
    </section>
  );
}

export interface LineChartProps {
  readonly labels: readonly string[];
  readonly series: readonly ChartSeries[];
  readonly area?: boolean;
  readonly height?: number;
  readonly threshold?: { readonly value: number; readonly label?: string };
  readonly formatValue?: (val: number) => string;
  readonly onPointSelect?: (label: string, index: number) => void;
}

export function LineChart({
  labels,
  series,
  area = false,
  height = 220,
  threshold,
  formatValue = (v) => String(v),
  onPointSelect,
}: LineChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const width = 600;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const allVals = [...series.flatMap((s) => s.values), ...(threshold ? [threshold.value] : [])];
  const maxVal = Math.max(1, ...allVals);
  const minVal = Math.min(0, ...allVals);
  const span = Math.max(1, maxVal - minVal);

  const xFor = (i: number): number =>
    labels.length <= 1 ? padL + plotW / 2 : padL + (i / (labels.length - 1)) * plotW;
  const yFor = (val: number): number => padT + plotH - ((val - minVal) / span) * plotH;

  return (
    <div data-slot="chart-svg-wrap">
      <svg
        viewBox={`0 0 ${String(width)} ${String(height)}`}
        role="img"
        aria-label={area ? 'Area chart' : 'Line chart'}
        data-slot="chart-svg"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
          const val = minVal + span * tick;
          const y = yFor(val);
          return (
            <g key={tick}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke="var(--mc-border)"
                strokeOpacity={0.35}
                strokeDasharray="3 3"
              />
              <text
                x={padL - 8}
                y={y + 3}
                textAnchor="end"
                fontSize="10"
                fill="var(--mc-muted-foreground)"
              >
                {formatValue(Math.round(val))}
              </text>
            </g>
          );
        })}

        {threshold ? (
          <g>
            <line
              x1={padL}
              x2={width - padR}
              y1={yFor(threshold.value)}
              y2={yFor(threshold.value)}
              stroke="var(--mc-warning)"
              strokeDasharray="5 4"
              strokeWidth={1.5}
            />
            {threshold.label ? (
              <text
                x={width - padR}
                y={yFor(threshold.value) - 5}
                textAnchor="end"
                fontSize="10"
                fill="var(--mc-warning)"
              >
                {threshold.label}
              </text>
            ) : null}
          </g>
        ) : null}

        {series.map((s, sIdx) => {
          const color = getChartSeriesColor(sIdx, s.colorToken);
          const points = labels.map((_, i) => ({ x: xFor(i), y: yFor(s.values[i] ?? 0) }));
          const linePath = points
            .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
            .join(' ');
          const areaPath =
            points.length > 0
              ? `${linePath} L ${(points[points.length - 1]?.x ?? padL).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${(points[0]?.x ?? padL).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
              : '';
          return (
            <g key={s.id}>
              {area ? <path d={areaPath} fill={color} fillOpacity={0.16} /> : null}
              <path d={linePath} fill="none" stroke={color} strokeWidth={2.2} />
              {points.map((pt, i) => (
                <circle
                  key={`${s.id}-${String(i)}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === i ? 4.5 : 2.8}
                  fill={color}
                  stroke="var(--mc-surface)"
                  strokeWidth={1.5}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => {
                    setHoveredIdx(i);
                  }}
                  onMouseLeave={() => {
                    setHoveredIdx(null);
                  }}
                  onClick={() => {
                    const lbl = labels[i];
                    if (lbl !== undefined) onPointSelect?.(lbl, i);
                  }}
                />
              ))}
            </g>
          );
        })}

        {labels.map((lbl, i) => (
          <text
            key={`${lbl}-${String(i)}`}
            x={xFor(i)}
            y={height - 6}
            textAnchor="middle"
            fontSize="10"
            fill="var(--mc-muted-foreground)"
          >
            {lbl}
          </text>
        ))}
      </svg>

      {hoveredIdx !== null && labels[hoveredIdx] !== undefined ? (
        <div data-slot="chart-tooltip" role="status">
          <strong>{labels[hoveredIdx]}</strong>
          {series.map((s) => (
            <span key={s.id} className="mc-tabular-nums">
              {s.label}: {formatValue(s.values[hoveredIdx] ?? 0)}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function AreaChart(props: Omit<LineChartProps, 'area'>) {
  return <LineChart {...props} area />;
}

export interface BarChartProps {
  readonly labels: readonly string[];
  readonly series: readonly ChartSeries[];
  readonly stacked?: boolean;
  readonly height?: number;
  readonly formatValue?: (val: number) => string;
  readonly onBarSelect?: (label: string, seriesId: string, value: number) => void;
}

export function BarChart({
  labels,
  series,
  stacked = false,
  height = 220,
  formatValue = (v) => String(v),
  onBarSelect,
}: BarChartProps) {
  const [hovered, setHovered] = useState<{ label: string; series: string; value: number } | null>(
    null,
  );
  const width = 600;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxVal = stacked
    ? Math.max(
        1,
        ...labels.map((_, idx) =>
          series.reduce((sum, s) => sum + Math.max(0, s.values[idx] ?? 0), 0),
        ),
      )
    : Math.max(1, ...series.flatMap((s) => s.values));

  const groupW = plotW / Math.max(1, labels.length);
  const barGap = 4;

  return (
    <div data-slot="chart-svg-wrap">
      <svg
        viewBox={`0 0 ${String(width)} ${String(height)}`}
        role="img"
        aria-label={stacked ? 'Stacked bar chart' : 'Bar chart'}
        data-slot="chart-svg"
      >
        {[0, 0.5, 1].map((tick) => {
          const val = maxVal * tick;
          const y = padT + plotH - tick * plotH;
          return (
            <g key={tick}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke="var(--mc-border)"
                strokeOpacity={0.35}
                strokeDasharray="3 3"
              />
              <text
                x={padL - 8}
                y={y + 3}
                textAnchor="end"
                fontSize="10"
                fill="var(--mc-muted-foreground)"
              >
                {formatValue(Math.round(val))}
              </text>
            </g>
          );
        })}

        {labels.map((lbl, idx) => {
          const groupX = padL + idx * groupW;
          let stackedY = padT + plotH;
          return (
            <g key={`${lbl}-${String(idx)}`}>
              {series.map((s, sIdx) => {
                const val = Math.max(0, s.values[idx] ?? 0);
                const h = (val / maxVal) * plotH;
                const color = getChartSeriesColor(sIdx, s.colorToken);
                if (stacked) {
                  stackedY -= h;
                  const barW = Math.max(8, groupW - 16);
                  return (
                    <rect
                      key={s.id}
                      x={groupX + (groupW - barW) / 2}
                      y={stackedY}
                      width={barW}
                      height={h}
                      rx={2}
                      fill={color}
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => {
                        setHovered({ label: lbl, series: s.label, value: val });
                      }}
                      onMouseLeave={() => {
                        setHovered(null);
                      }}
                      onClick={() => {
                        onBarSelect?.(lbl, s.id, val);
                      }}
                    />
                  );
                }
                const subW = Math.max(
                  6,
                  (groupW - 14 - barGap * (series.length - 1)) / Math.max(1, series.length),
                );
                const x = groupX + 7 + sIdx * (subW + barGap);
                const y = padT + plotH - h;
                return (
                  <rect
                    key={s.id}
                    x={x}
                    y={y}
                    width={subW}
                    height={h}
                    rx={2}
                    fill={color}
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => {
                      setHovered({ label: lbl, series: s.label, value: val });
                    }}
                    onMouseLeave={() => {
                      setHovered(null);
                    }}
                    onClick={() => {
                      onBarSelect?.(lbl, s.id, val);
                    }}
                  />
                );
              })}
              <text
                x={groupX + groupW / 2}
                y={height - 6}
                textAnchor="middle"
                fontSize="10"
                fill="var(--mc-muted-foreground)"
              >
                {lbl}
              </text>
            </g>
          );
        })}
      </svg>

      {hovered ? (
        <div data-slot="chart-tooltip" role="status">
          <strong>{hovered.label}</strong>
          <span>
            {hovered.series}: {formatValue(hovered.value)}
          </span>
        </div>
      ) : null}
    </div>
  );
}

export interface DonutSegment {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly colorToken?: string;
}

export interface DonutChartProps {
  readonly segments: readonly DonutSegment[];
  readonly size?: number;
  readonly strokeWidth?: number;
  readonly centerLabel?: string;
  readonly centerValue?: string;
}

export function DonutChart({
  segments,
  size = 180,
  strokeWidth = 22,
  centerLabel,
  centerValue,
}: DonutChartProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const total = Math.max(
    1,
    segments.reduce((acc, seg) => acc + Math.max(0, seg.value), 0),
  );
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  const segmentArcs = segments.reduce<
    Array<{ seg: DonutSegment; idx: number; dash: number; offset: number }>
  >((acc, seg, idx) => {
    const prev = acc[acc.length - 1];
    const currentOffset = prev ? prev.offset + prev.dash : 0;
    const fraction = Math.max(0, seg.value) / total;
    const dash = fraction * circumference;
    acc.push({ seg, idx, dash, offset: currentOffset });
    return acc;
  }, []);

  return (
    <div data-slot="donut-chart">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${String(size)} ${String(size)}`}
        role="img"
        aria-label={centerLabel ? `${centerLabel} donut chart` : 'Donut chart'}
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="var(--mc-muted)"
          strokeWidth={strokeWidth}
        />
        {segmentArcs.map(({ seg, idx, dash, offset: currentOffset }) => {
          const isHovered = activeId === seg.id;
          return (
            <circle
              key={seg.id}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={getChartSeriesColor(idx, seg.colorToken)}
              strokeWidth={isHovered ? strokeWidth + 3 : strokeWidth}
              strokeDasharray={`${dash.toFixed(2)} ${circumference.toFixed(2)}`}
              strokeDashoffset={-currentOffset}
              transform={`rotate(-90 ${String(center)} ${String(center)})`}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => {
                setActiveId(seg.id);
              }}
              onMouseLeave={() => {
                setActiveId(null);
              }}
            />
          );
        })}
        {centerValue ? (
          <text
            x={center}
            y={centerLabel ? center - 2 : center + 5}
            textAnchor="middle"
            fontSize="18"
            fontWeight="700"
            fill="var(--mc-foreground)"
          >
            {centerValue}
          </text>
        ) : null}
        {centerLabel ? (
          <text
            x={center}
            y={center + 14}
            textAnchor="middle"
            fontSize="10"
            fill="var(--mc-muted-foreground)"
          >
            {centerLabel}
          </text>
        ) : null}
      </svg>
      <div data-slot="donut-legend">
        {segments.map((seg, idx) => (
          <div
            key={seg.id}
            data-slot="donut-legend-row"
            data-active={activeId === seg.id ? 'true' : undefined}
          >
            <span data-slot="chart-legend-item">
              <span
                aria-hidden="true"
                data-slot="chart-legend-swatch"
                style={{ backgroundColor: getChartSeriesColor(idx, seg.colorToken) }}
              />
              <span>{seg.label}</span>
            </span>
            <span className="mc-tabular-nums">
              {String(Math.round((Math.max(0, seg.value) / total) * 100))}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface SparklineProps {
  readonly values: readonly number[];
  readonly width?: number;
  readonly height?: number;
  readonly colorToken?: string;
  readonly label?: string;
}

export function Sparkline({
  values,
  width = 120,
  height = 32,
  colorToken = 'var(--mc-chart-1)',
  label = 'Sparkline trend',
}: SparklineProps) {
  if (values.length === 0) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = Math.max(1, max - min);
  const d = values
    .map((v, i) => {
      const x = values.length === 1 ? width / 2 : (i / (values.length - 1)) * width;
      const y = height - 4 - ((v - min) / span) * (height - 8);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${String(width)} ${String(height)}`}
      role="img"
      aria-label={label}
      data-slot="sparkline"
    >
      <path d={d} fill="none" stroke={colorToken} strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

export interface GaugeChartProps {
  readonly value: number;
  readonly max?: number;
  readonly label: string;
  readonly unit?: string;
}

export function GaugeChart({ value, max = 100, label, unit = '%' }: GaugeChartProps) {
  const safeMax = Math.max(1, max);
  const clamped = Math.min(safeMax, Math.max(0, value));
  const ratio = clamped / safeMax;
  const r = 64;
  const halfCirc = Math.PI * r;
  const strokeColor =
    ratio >= 0.85
      ? 'var(--mc-destructive)'
      : ratio >= 0.65
        ? 'var(--mc-warning)'
        : 'var(--mc-success)';

  return (
    <div
      data-slot="gauge-chart"
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
    >
      <svg width="160" height="96" viewBox="0 0 160 96">
        <path
          d="M 16 82 A 64 64 0 0 1 144 82"
          fill="none"
          stroke="var(--mc-muted)"
          strokeWidth={12}
          strokeLinecap="round"
        />
        <path
          d="M 16 82 A 64 64 0 0 1 144 82"
          fill="none"
          stroke={strokeColor}
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={`${(ratio * halfCirc).toFixed(2)} ${halfCirc.toFixed(2)}`}
        />
        <text
          x="80"
          y="70"
          textAnchor="middle"
          fontSize="20"
          fontWeight="700"
          fill="var(--mc-foreground)"
        >
          {String(clamped)}
          {unit}
        </text>
        <text x="80" y="88" textAnchor="middle" fontSize="11" fill="var(--mc-muted-foreground)">
          {label}
        </text>
      </svg>
    </div>
  );
}
