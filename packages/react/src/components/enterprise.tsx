'use client';

import {
  Bot,
  CheckCircle2,
  Clock,
  Copy,
  RefreshCw,
  Send,
  Shield,
  Square,
  Terminal,
  Trash2,
  User,
  Wrench,
} from 'lucide-react';
import {
  useState,
  type DragEvent,
  type HTMLAttributes,
  type ReactNode,
  type SyntheticEvent,
} from 'react';

import { cn } from '../lib/cn.js';

/* ---- KanbanBoard (Drag-and-Drop + Accessible Keyboard Move) ---- */

export interface KanbanCardItem {
  readonly id: string;
  readonly columnId: string;
  readonly title: string;
  readonly description?: string;
  readonly priority?: 'low' | 'medium' | 'high' | 'urgent';
  readonly assignee?: string;
  readonly tags?: readonly string[];
}

export interface KanbanColumnDef {
  readonly id: string;
  readonly title: string;
  readonly limit?: number;
}

export interface KanbanBoardProps extends HTMLAttributes<HTMLDivElement> {
  readonly columns: readonly KanbanColumnDef[];
  readonly cards: readonly KanbanCardItem[];
  readonly onCardMove: (cardId: string, targetColumnId: string) => void;
}

export function KanbanBoard({ columns, cards, onCardMove, className, ...props }: KanbanBoardProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overColId, setOverColId] = useState<string | null>(null);

  const handleDrop = (event: DragEvent<HTMLElement>, columnId: string): void => {
    event.preventDefault();
    const droppedId = event.dataTransfer.getData('text/plain') || draggingId;
    if (droppedId) {
      onCardMove(droppedId, columnId);
    }
    setDraggingId(null);
    setOverColId(null);
  };

  return (
    <div data-slot="kanban-board" className={cn(className)} {...props}>
      {columns.map((col) => {
        const colCards = cards.filter((c) => c.columnId === col.id);
        const overLimit = col.limit !== undefined && colCards.length > col.limit;
        return (
          <section
            key={col.id}
            aria-label={`${col.title} column`}
            data-slot="kanban-column"
            data-drop-target={overColId === col.id ? 'true' : undefined}
            onDragOver={(e) => {
              e.preventDefault();
              setOverColId(col.id);
            }}
            onDragLeave={() => {
              if (overColId === col.id) setOverColId(null);
            }}
            onDrop={(e) => {
              handleDrop(e, col.id);
            }}
          >
            <div data-slot="kanban-column-header">
              <span>{col.title}</span>
              <span
                data-slot="badge"
                data-size="sm"
                data-variant={overLimit ? 'destructive' : 'default'}
              >
                {col.limit !== undefined
                  ? `${String(colCards.length)} / ${String(col.limit)}`
                  : String(colCards.length)}
              </span>
            </div>

            <div data-slot="kanban-cards">
              {colCards.map((card) => (
                <article
                  key={card.id}
                  draggable
                  data-slot="kanban-card"
                  data-dragging={draggingId === card.id ? 'true' : undefined}
                  onDragStart={(e) => {
                    setDraggingId(card.id);
                    e.dataTransfer.setData('text/plain', card.id);
                  }}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setOverColId(null);
                  }}
                >
                  <div data-slot="kanban-card-title">{card.title}</div>
                  {card.description ? <p data-slot="kanban-card-desc">{card.description}</p> : null}
                  <div data-slot="kanban-card-footer">
                    {card.priority ? (
                      <span
                        data-slot="badge"
                        data-size="sm"
                        data-variant={
                          card.priority === 'urgent'
                            ? 'destructive'
                            : card.priority === 'high'
                              ? 'warning'
                              : 'primary'
                        }
                      >
                        {card.priority}
                      </span>
                    ) : null}
                    <label className="mc-sr-only" htmlFor={`move-${card.id}`}>
                      Move {card.title} to column
                    </label>
                    <select
                      id={`move-${card.id}`}
                      aria-label={`Move ${card.title} to column`}
                      value={card.columnId}
                      data-slot="data-table-select"
                      onChange={(e) => {
                        onCardMove(card.id, e.target.value);
                      }}
                    >
                      {columns.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          Move: {opt.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/* ---- Timeline / Activity Feed / Approval History ---- */

export interface TimelineEntry {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly timestamp: string;
  readonly actor?: string;
  readonly tone?: 'default' | 'primary' | 'success' | 'warning' | 'destructive';
}

export interface TimelineProps extends HTMLAttributes<HTMLOListElement> {
  readonly items: readonly TimelineEntry[];
}

export function Timeline({ items, className, ...props }: TimelineProps) {
  return (
    <ol data-slot="timeline" className={cn(className)} {...props}>
      {items.map((item) => (
        <li key={item.id} data-slot="timeline-item" data-tone={item.tone ?? 'default'}>
          <span aria-hidden="true" data-slot="timeline-dot" />
          <div data-slot="timeline-content">
            <div data-slot="timeline-head">
              <strong data-slot="timeline-title">{item.title}</strong>
              <span data-slot="timeline-time">
                <Clock aria-hidden="true" size={12} />
                {item.timestamp}
              </span>
            </div>
            {item.description ? <p data-slot="timeline-desc">{item.description}</p> : null}
            {item.actor ? <div data-slot="form-description">By {item.actor}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ---- PermissionMatrix (Enterprise RBAC UI Contract) ---- */

export interface PermissionMatrixRole {
  readonly id: string;
  readonly name: string;
}

export interface PermissionMatrixItem {
  readonly id: string;
  readonly label: string;
  readonly scope: string;
}

export interface PermissionMatrixProps {
  readonly roles: readonly PermissionMatrixRole[];
  readonly permissions: readonly PermissionMatrixItem[];
  readonly grants: Readonly<Record<string, readonly string[]>>;
  readonly onToggleGrant: (roleId: string, permissionId: string, nextGranted: boolean) => void;
  readonly readOnly?: boolean;
  readonly className?: string;
}

export function PermissionMatrix({
  roles,
  permissions,
  grants,
  onToggleGrant,
  readOnly = false,
  className,
}: PermissionMatrixProps) {
  return (
    <div data-slot="table-container" className={cn(className)}>
      <table data-slot="table" aria-label="Role permission matrix">
        <thead data-slot="table-header">
          <tr data-slot="table-row">
            <th data-slot="table-head">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
                <Shield aria-hidden="true" size={13} />
                Permission
              </span>
            </th>
            {roles.map((role) => (
              <th key={role.id} data-slot="table-head" data-align="center">
                {role.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody data-slot="table-body">
          {permissions.map((perm) => (
            <tr key={perm.id} data-slot="table-row">
              <td data-slot="table-cell">
                <div style={{ fontWeight: 600 }}>{perm.label}</div>
                <div data-slot="form-description">{perm.scope}</div>
              </td>
              {roles.map((role) => {
                const roleGrants = grants[role.id] ?? [];
                const checked = roleGrants.includes(perm.id);
                return (
                  <td key={`${role.id}-${perm.id}`} data-slot="table-cell" data-align="center">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={readOnly}
                      aria-label={`${role.name}: ${perm.label}`}
                      onChange={() => {
                        onToggleGrant(role.id, perm.id, !checked);
                      }}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---- TerminalViewer / DevOps LogStream ---- */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
  readonly id: string;
  readonly timestamp: string;
  readonly level: LogLevel;
  readonly source: string;
  readonly message: string;
}

export interface TerminalViewerProps {
  readonly title?: string;
  readonly logs: readonly LogEntry[];
  readonly onClear?: () => void;
  readonly className?: string;
}

export function TerminalViewer({
  title = 'Live Log Stream',
  logs,
  onClear,
  className,
}: TerminalViewerProps) {
  const [levelFilter, setLevelFilter] = useState<'all' | LogLevel>('all');
  const [query, setQuery] = useState('');

  const filtered = logs.filter((entry) => {
    const matchesLevel = levelFilter === 'all' || entry.level === levelFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      q.length === 0 ||
      entry.message.toLowerCase().includes(q) ||
      entry.source.toLowerCase().includes(q);
    return matchesLevel && matchesQuery;
  });

  const handleCopy = (): void => {
    const text = filtered
      .map((l) => `${l.timestamp} [${l.level.toUpperCase()}] (${l.source}) ${l.message}`)
      .join('\n');
    if (typeof navigator !== 'undefined' && 'clipboard' in navigator) {
      void navigator.clipboard.writeText(text).catch(() => undefined);
    }
  };

  return (
    <section aria-label={title} data-slot="terminal" className={cn(className)}>
      <div data-slot="terminal-header">
        <div data-slot="terminal-title">
          <Terminal aria-hidden="true" size={14} />
          <span>{title}</span>
        </div>
        <div data-slot="terminal-controls">
          <input
            type="search"
            aria-label="Filter logs"
            placeholder="Filter logs..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
            }}
            data-slot="terminal-search"
          />
          <select
            aria-label="Log level filter"
            value={levelFilter}
            data-slot="data-table-select"
            onChange={(e) => {
              const v = e.target.value;
              if (v === 'all' || v === 'debug' || v === 'info' || v === 'warn' || v === 'error') {
                setLevelFilter(v);
              }
            }}
          >
            <option value="all">All levels</option>
            <option value="info">INFO</option>
            <option value="warn">WARN</option>
            <option value="error">ERROR</option>
            <option value="debug">DEBUG</option>
          </select>
          <button
            type="button"
            aria-label="Copy logs"
            data-slot="data-table-toolbtn"
            onClick={handleCopy}
          >
            <Copy aria-hidden="true" size={13} />
          </button>
          {onClear ? (
            <button
              type="button"
              aria-label="Clear logs"
              data-slot="data-table-toolbtn"
              onClick={onClear}
            >
              <Trash2 aria-hidden="true" size={13} />
            </button>
          ) : null}
        </div>
      </div>

      <div data-slot="terminal-body" role="log" aria-live="polite" tabIndex={0}>
        {filtered.length === 0 ? (
          <div data-slot="terminal-empty">No log entries match the active filter.</div>
        ) : (
          filtered.map((entry) => (
            <div key={entry.id} data-slot="terminal-line" data-level={entry.level}>
              <span data-slot="terminal-ts">{entry.timestamp}</span>
              <span data-slot="terminal-lvl">{entry.level.toUpperCase()}</span>
              <span data-slot="terminal-src">{entry.source}</span>
              <span data-slot="terminal-msg">{entry.message}</span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

/* ---- AI & Chat Components ---- */

export interface ToolCallRecord {
  readonly id: string;
  readonly name: string;
  readonly status: 'running' | 'completed' | 'error';
  readonly summary?: string;
}

export interface ChatMessageItem {
  readonly id: string;
  readonly role: 'user' | 'assistant' | 'system';
  readonly content: string;
  readonly streaming?: boolean;
  readonly citations?: readonly string[];
  readonly toolCalls?: readonly ToolCallRecord[];
  readonly timestamp?: string;
}

export function TokenUsageIndicator({
  used,
  limit,
}: {
  readonly used: number;
  readonly limit: number;
}) {
  const safeLimit = Math.max(1, limit);
  const pct = Math.min(100, Math.round((used / safeLimit) * 100));
  return (
    <div data-slot="token-usage" className="mc-tabular-nums">
      <span>
        Context: {used.toLocaleString()} / {safeLimit.toLocaleString()} tokens ({String(pct)}%)
      </span>
      <div data-slot="progress" data-size="sm" data-variant={pct > 85 ? 'warning' : 'primary'}>
        <div data-slot="progress-indicator" style={{ width: `${String(pct)}%` }} />
      </div>
    </div>
  );
}

export interface ChatInterfaceProps {
  readonly messages: readonly ChatMessageItem[];
  readonly onSend: (prompt: string) => void;
  readonly isStreaming?: boolean;
  readonly onStop?: () => void;
  readonly onRegenerate?: () => void;
  readonly tokenUsage?: { readonly used: number; readonly limit: number };
  readonly placeholder?: string;
  readonly headerSlot?: ReactNode;
  readonly className?: string;
}

export function ChatInterface({
  messages,
  onSend,
  isStreaming = false,
  onStop,
  onRegenerate,
  tokenUsage,
  placeholder = 'Ask the Monarch assistant...',
  headerSlot,
  className,
}: ChatInterfaceProps) {
  const [draft, setDraft] = useState('');

  const handleSubmit = (event: SyntheticEvent): void => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isStreaming) return;
    onSend(trimmed);
    setDraft('');
  };

  return (
    <section aria-label="AI Chat Assistant" data-slot="chat-container" className={cn(className)}>
      {headerSlot || tokenUsage ? (
        <div data-slot="chat-header">
          <div>{headerSlot}</div>
          {tokenUsage ? (
            <TokenUsageIndicator used={tokenUsage.used} limit={tokenUsage.limit} />
          ) : null}
        </div>
      ) : null}

      <div
        data-slot="chat-messages"
        role="log"
        aria-live="polite"
        aria-busy={isStreaming || undefined}
      >
        {messages.map((msg) => (
          <article key={msg.id} data-slot="chat-message" data-role={msg.role}>
            <div data-slot="chat-avatar" aria-hidden="true">
              {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
            </div>
            <div data-slot="chat-bubble">
              {msg.toolCalls && msg.toolCalls.length > 0 ? (
                <div data-slot="chat-tools">
                  {msg.toolCalls.map((tool) => (
                    <div key={tool.id} data-slot="chat-tool-call" data-status={tool.status}>
                      <Wrench aria-hidden="true" size={12} />
                      <strong>{tool.name}</strong>
                      <span>· {tool.summary ?? tool.status}</span>
                      {tool.status === 'completed' ? (
                        <CheckCircle2 aria-hidden="true" size={12} />
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}

              <div data-slot="chat-text">
                {msg.content}
                {msg.streaming ? <span aria-hidden="true" data-slot="streaming-cursor" /> : null}
              </div>

              {msg.citations && msg.citations.length > 0 ? (
                <div data-slot="chat-citations">
                  {msg.citations.map((cite) => (
                    <span key={cite} data-slot="badge" data-size="sm" data-variant="outline">
                      {cite}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </div>

      <form data-slot="chat-composer" onSubmit={handleSubmit}>
        <input
          type="text"
          aria-label="Message prompt"
          value={draft}
          placeholder={placeholder}
          disabled={isStreaming}
          data-slot="input"
          onChange={(e) => {
            setDraft(e.target.value);
          }}
        />
        {isStreaming && onStop ? (
          <button type="button" className="mc-btn mc-btn--destructive mc-btn--sm" onClick={onStop}>
            <Square aria-hidden="true" size={13} />
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={draft.trim().length === 0}
            className="mc-btn mc-btn--default mc-btn--sm"
          >
            <Send aria-hidden="true" size={13} />
            Send
          </button>
        )}
        {!isStreaming && onRegenerate && messages.length > 0 ? (
          <button
            type="button"
            aria-label="Regenerate response"
            className="mc-btn mc-btn--outline mc-btn--sm"
            onClick={onRegenerate}
          >
            <RefreshCw aria-hidden="true" size={13} />
          </button>
        ) : null}
      </form>
    </section>
  );
}
