'use client';

import { Calendar, GitBranch, Plus, RotateCcw, Trash2, ZoomIn, ZoomOut } from 'lucide-react';
import { useMemo, useState } from 'react';

import { cn } from '../lib/cn.js';
import { Button } from './button.js';
import { Badge, type StatusVariant } from './feedback.js';
import { Input } from './input.js';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select.js';

/* ============================================================================
 * 1. WorkflowCanvas / DagViewer — Interactive DAG & Node Inspector
 * ============================================================================ */

export interface WorkflowNodeDef {
  readonly id: string;
  readonly label: string;
  readonly kind: string;
  readonly status: 'idle' | 'running' | 'success' | 'error';
  readonly x: number;
  readonly y: number;
  readonly meta?: string;
}

export interface WorkflowEdgeDef {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  readonly label?: string;
}

export interface WorkflowCanvasProps {
  readonly nodes: readonly WorkflowNodeDef[];
  readonly edges: readonly WorkflowEdgeDef[];
  readonly selectedNodeId?: string;
  readonly onSelectNode?: (node: WorkflowNodeDef) => void;
  readonly className?: string;
}

function workflowStatusVariant(status: WorkflowNodeDef['status']): StatusVariant {
  if (status === 'success') return 'success';
  if (status === 'error') return 'destructive';
  if (status === 'running') return 'info';
  return 'default';
}

export function WorkflowCanvas({
  nodes,
  edges,
  selectedNodeId: controlledSelectedId,
  onSelectNode,
  className,
}: WorkflowCanvasProps) {
  const [uncontrolledId, setUncontrolledId] = useState<string | undefined>(nodes[0]?.id);
  const [zoom, setZoom] = useState(1);
  const selectedId = controlledSelectedId ?? uncontrolledId;

  const nodeMap = useMemo(() => {
    const map = new Map<string, WorkflowNodeDef>();
    for (const node of nodes) map.set(node.id, node);
    return map;
  }, [nodes]);

  const activeNode = selectedId ? nodeMap.get(selectedId) : undefined;

  return (
    <section aria-label="Workflow DAG Canvas" data-slot="workflow-canvas" className={cn(className)}>
      <div data-slot="workflow-toolbar">
        <div data-slot="block-icon-title">
          <GitBranch size={15} aria-hidden="true" />
          <span className="font-mono text-xs font-semibold">
            DAG ({String(nodes.length)} nodes · {String(edges.length)} edges)
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            size="xs"
            variant="outline"
            aria-label="Zoom out workflow"
            onClick={() => {
              setZoom((z) => Math.max(0.6, Number((z - 0.1).toFixed(2))));
            }}
          >
            <ZoomOut size={13} aria-hidden="true" />
          </Button>
          <span className="font-mono text-xs mc-tabular-nums">{Math.round(zoom * 100)}%</span>
          <Button
            size="xs"
            variant="outline"
            aria-label="Zoom in workflow"
            onClick={() => {
              setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))));
            }}
          >
            <ZoomIn size={13} aria-hidden="true" />
          </Button>
          <Button
            size="xs"
            variant="ghost"
            aria-label="Reset workflow zoom"
            onClick={() => {
              setZoom(1);
            }}
          >
            <RotateCcw size={13} aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div data-slot="workflow-stage">
        <div
          data-slot="workflow-viewport"
          style={{ transform: `scale(${String(zoom)})`, transformOrigin: 'top left' }}
        >
          <svg
            width="640"
            height="240"
            viewBox="0 0 640 240"
            aria-hidden="true"
            data-slot="workflow-edges"
          >
            {edges.map((edge) => {
              const src = nodeMap.get(edge.from);
              const dst = nodeMap.get(edge.to);
              if (!src || !dst) return null;
              const x1 = src.x + 140;
              const y1 = src.y + 30;
              const x2 = dst.x;
              const y2 = dst.y + 30;
              const midX = (x1 + x2) / 2;
              return (
                <path
                  key={edge.id}
                  d={`M ${String(x1)} ${String(y1)} C ${String(midX)} ${String(y1)}, ${String(midX)} ${String(y2)}, ${String(x2)} ${String(y2)}`}
                  fill="none"
                  stroke="var(--mc-primary)"
                  strokeWidth={2}
                  strokeOpacity={0.75}
                />
              );
            })}
          </svg>

          {nodes.map((node) => {
            const isSelected = node.id === selectedId;
            return (
              <button
                key={node.id}
                type="button"
                aria-pressed={isSelected}
                data-slot="workflow-node"
                data-selected={isSelected || undefined}
                data-status={node.status}
                style={{ left: `${String(node.x)}px`, top: `${String(node.y)}px` }}
                onClick={() => {
                  setUncontrolledId(node.id);
                  onSelectNode?.(node);
                }}
              >
                <div data-slot="workflow-node-head">
                  <span data-slot="workflow-node-kind">{node.kind}</span>
                  <Badge size="sm" variant={workflowStatusVariant(node.status)} dot>
                    {node.status}
                  </Badge>
                </div>
                <div data-slot="workflow-node-label">{node.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {activeNode ? (
        <div data-slot="workflow-inspector" role="status">
          <strong>{activeNode.label}</strong>
          <span>({activeNode.kind})</span>
          <Badge size="sm" variant={workflowStatusVariant(activeNode.status)}>
            {activeNode.status}
          </Badge>
          {activeNode.meta ? (
            <span className="text-[var(--mc-muted-foreground)]">{activeNode.meta}</span>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

/* ============================================================================
 * 2. FilterExpressionBuilder — Composable AND / OR Query Rule Builder
 * ============================================================================ */

export interface FilterRuleItem {
  readonly id: string;
  readonly field: string;
  readonly operator: 'eq' | 'neq' | 'contains' | 'gt' | 'lt';
  readonly value: string;
}

export interface FilterExpressionGroup {
  readonly combinator: 'AND' | 'OR';
  readonly rules: readonly FilterRuleItem[];
}

export interface FilterExpressionBuilderProps {
  readonly fields: readonly { readonly id: string; readonly label: string }[];
  readonly value: FilterExpressionGroup;
  readonly onChange: (next: FilterExpressionGroup) => void;
  readonly className?: string;
}

const OPERATORS: readonly { readonly id: FilterRuleItem['operator']; readonly label: string }[] = [
  { id: 'eq', label: 'equals' },
  { id: 'neq', label: 'not equals' },
  { id: 'contains', label: 'contains' },
  { id: 'gt', label: 'greater than' },
  { id: 'lt', label: 'less than' },
];

export function FilterExpressionBuilder({
  fields,
  value,
  onChange,
  className,
}: FilterExpressionBuilderProps) {
  const defaultField = fields[0]?.id ?? 'status';

  const updateRule = (id: string, patch: Partial<FilterRuleItem>): void => {
    onChange({
      ...value,
      rules: value.rules.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    });
  };

  const addRule = (): void => {
    const id = `rule-${String(Date.now())}-${String(value.rules.length)}`;
    onChange({
      ...value,
      rules: [...value.rules, { id, field: defaultField, operator: 'eq', value: '' }],
    });
  };

  const removeRule = (id: string): void => {
    onChange({
      ...value,
      rules: value.rules.filter((r) => r.id !== id),
    });
  };

  const previewExpression = value.rules
    .map((r) => `${r.field} ${r.operator} "${r.value}"`)
    .join(` ${value.combinator} `);

  return (
    <section
      aria-label="Filter expression builder"
      data-slot="filter-builder"
      className={cn(className)}
    >
      <div data-slot="block-header-row">
        <div role="group" aria-label="Logical combinator" data-slot="block-mode-tabs">
          {(['AND', 'OR'] as const).map((comb) => (
            <button
              key={comb}
              type="button"
              data-slot="block-mode-tab"
              data-active={value.combinator === comb || undefined}
              aria-pressed={value.combinator === comb}
              onClick={() => {
                onChange({ ...value, combinator: comb });
              }}
            >
              Match {comb}
            </button>
          ))}
        </div>
        <Button
          size="sm"
          variant="outline"
          leftIcon={<Plus size={13} aria-hidden="true" />}
          onClick={addRule}
        >
          Add Condition
        </Button>
      </div>

      <div data-slot="filter-rules">
        {value.rules.map((rule, idx) => (
          <div key={rule.id} data-slot="filter-rule-row">
            <Select
              value={rule.field}
              onValueChange={(field) => {
                updateRule(rule.id, { field });
              }}
            >
              <SelectTrigger aria-label={`Field ${String(idx + 1)}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {fields.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={rule.operator}
              onValueChange={(op) => {
                if (
                  op === 'eq' ||
                  op === 'neq' ||
                  op === 'contains' ||
                  op === 'gt' ||
                  op === 'lt'
                ) {
                  updateRule(rule.id, { operator: op });
                }
              }}
            >
              <SelectTrigger aria-label={`Operator ${String(idx + 1)}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {OPERATORS.map((o) => (
                  <SelectItem key={o.id} value={o.id}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              size="sm"
              aria-label={`Value ${String(idx + 1)}`}
              placeholder="Value..."
              value={rule.value}
              onValueChange={(v) => {
                updateRule(rule.id, { value: v });
              }}
            />

            <Button
              size="sm"
              variant="ghost"
              aria-label={`Remove condition ${String(idx + 1)}`}
              onClick={() => {
                removeRule(rule.id);
              }}
            >
              <Trash2 size={13} aria-hidden="true" />
            </Button>
          </div>
        ))}
      </div>

      <div data-slot="filter-preview">
        <code>{previewExpression || '(no active filters)'}</code>
      </div>
    </section>
  );
}

/* ============================================================================
 * 3. GanttTimeline — Project Roadmap & Milestone Timeline
 * ============================================================================ */

export interface GanttTaskItem {
  readonly id: string;
  readonly title: string;
  readonly owner: string;
  readonly startDay: number;
  readonly durationDays: number;
  readonly progress: number;
  readonly tone?: StatusVariant;
}

export interface GanttTimelineProps {
  readonly tasks: readonly GanttTaskItem[];
  readonly totalDays?: number;
  readonly onSelectTask?: (task: GanttTaskItem) => void;
  readonly className?: string;
}

export function GanttTimeline({
  tasks,
  totalDays = 30,
  onSelectTask,
  className,
}: GanttTimelineProps) {
  const safeTotal = Math.max(1, totalDays);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <section aria-label="Project Gantt Timeline" data-slot="gantt" className={cn(className)}>
      <div data-slot="gantt-header">
        <span>Task / Owner</span>
        <span>Day 1 – Day {String(safeTotal)}</span>
      </div>
      <div data-slot="gantt-rows">
        {tasks.map((task) => {
          const leftPct = Math.min(100, Math.max(0, (task.startDay / safeTotal) * 100));
          const widthPct = Math.min(
            100 - leftPct,
            Math.max(4, (task.durationDays / safeTotal) * 100),
          );
          const isSelected = selectedId === task.id;
          return (
            <button
              key={task.id}
              type="button"
              data-slot="gantt-row"
              data-selected={isSelected || undefined}
              onClick={() => {
                setSelectedId(task.id);
                onSelectTask?.(task);
              }}
            >
              <div data-slot="gantt-label">
                <strong>{task.title}</strong>
                <span>{task.owner}</span>
              </div>
              <div data-slot="gantt-track">
                <div
                  data-slot="gantt-bar"
                  data-tone={task.tone ?? 'info'}
                  style={{
                    insetInlineStart: `${leftPct.toFixed(1)}%`,
                    width: `${widthPct.toFixed(1)}%`,
                  }}
                >
                  <span
                    data-slot="gantt-progress"
                    style={{ width: `${String(Math.min(100, Math.max(0, task.progress)))}%` }}
                  />
                  <span data-slot="gantt-pct">{String(task.progress)}%</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* ============================================================================
 * 4. CalendarScheduler — Interactive Event Agenda & Schedule Grid
 * ============================================================================ */

export interface ScheduledEventItem {
  readonly id: string;
  readonly date: string; // YYYY-MM-DD
  readonly time: string;
  readonly title: string;
  readonly category?: string;
  readonly tone?: StatusVariant;
}

export interface CalendarSchedulerProps {
  readonly monthLabel: string;
  readonly dates: readonly string[];
  readonly events: readonly ScheduledEventItem[];
  readonly onSelectEvent?: (event: ScheduledEventItem) => void;
  readonly className?: string;
}

export function CalendarScheduler({
  monthLabel,
  dates,
  events,
  onSelectEvent,
  className,
}: CalendarSchedulerProps) {
  const [selectedDate, setSelectedDate] = useState<string>(dates[0] ?? '');

  const eventsByDate = useMemo(() => {
    const map = new Map<string, ScheduledEventItem[]>();
    for (const evt of events) {
      const list = map.get(evt.date) ?? [];
      list.push(evt);
      map.set(evt.date, list);
    }
    return map;
  }, [events]);

  const activeEvents = eventsByDate.get(selectedDate) ?? [];

  return (
    <section aria-label="Calendar scheduler" data-slot="scheduler" className={cn(className)}>
      <div data-slot="block-header-row">
        <div data-slot="block-icon-title">
          <Calendar size={15} aria-hidden="true" />
          <span className="font-[var(--mc-font-display)] text-sm font-semibold">{monthLabel}</span>
        </div>
        <span className="font-mono text-xs text-[var(--mc-muted-foreground)]">
          Selected: {selectedDate}
        </span>
      </div>

      <div data-slot="scheduler-days" role="listbox" aria-label="Schedule dates">
        {dates.map((date) => {
          const count = eventsByDate.get(date)?.length ?? 0;
          const isSelected = date === selectedDate;
          const dayNum = date.split('-')[2] ?? date;
          return (
            <button
              key={date}
              type="button"
              role="option"
              aria-selected={isSelected}
              data-slot="scheduler-day"
              data-selected={isSelected || undefined}
              onClick={() => {
                setSelectedDate(date);
              }}
            >
              <span className="mc-tabular-nums font-semibold">{dayNum}</span>
              {count > 0 ? <span data-slot="scheduler-dot">{String(count)}</span> : null}
            </button>
          );
        })}
      </div>

      <div data-slot="scheduler-agenda">
        {activeEvents.length === 0 ? (
          <div data-slot="scheduler-empty">No scheduled events for {selectedDate}.</div>
        ) : (
          activeEvents.map((evt) => (
            <button
              key={evt.id}
              type="button"
              data-slot="scheduler-event"
              onClick={() => {
                onSelectEvent?.(evt);
              }}
            >
              <span className="font-mono text-xs text-[var(--mc-primary)]">{evt.time}</span>
              <span data-slot="scheduler-event-title">{evt.title}</span>
              {evt.category ? (
                <Badge size="sm" variant={evt.tone ?? 'info'}>
                  {evt.category}
                </Badge>
              ) : null}
            </button>
          ))
        )}
      </div>
    </section>
  );
}
