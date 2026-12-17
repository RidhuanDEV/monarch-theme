'use client';

import {
  Building2,
  ChevronDown,
  ChevronRight,
  FileCode2,
  Folder,
  FolderOpen,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';

import { cn } from '../lib/cn.js';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select.js';

/* ============================================================================
 * 1. WorkspaceSwitcher — Multi-Tenant Workspace Selector
 * ============================================================================ */

export interface WorkspaceOption {
  readonly id: string;
  readonly name: string;
  readonly plan?: string;
}

export interface WorkspaceSwitcherProps {
  readonly workspaces: readonly WorkspaceOption[];
  readonly value: string;
  readonly onValueChange: (workspaceId: string) => void;
  readonly label?: string;
  readonly className?: string;
}

export function WorkspaceSwitcher({
  workspaces,
  value,
  onValueChange,
  label = 'Active workspace',
  className,
}: WorkspaceSwitcherProps) {
  return (
    <div data-slot="workspace-switcher" className={cn(className)}>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger aria-label={label}>
          <span data-slot="workspace-switcher-prefix" aria-hidden="true">
            <Building2 size={14} />
          </span>
          <SelectValue placeholder="Select workspace" />
        </SelectTrigger>
        <SelectContent>
          {workspaces.map((ws) => (
            <SelectItem key={ws.id} value={ws.id}>
              {ws.plan ? `${ws.name} (${ws.plan})` : ws.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/* ============================================================================
 * 2. CollapsibleSidebar & AppShell
 * ============================================================================ */

export interface SidebarNavItem {
  readonly id: string;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly badge?: string;
}

export interface CollapsibleSidebarProps {
  readonly items: readonly SidebarNavItem[];
  readonly activeId: string;
  readonly onSelect: (id: string) => void;
  readonly collapsed?: boolean;
  readonly onCollapsedChange?: (collapsed: boolean) => void;
  readonly header?: ReactNode;
  readonly footer?: ReactNode;
  readonly className?: string;
}

export function CollapsibleSidebar({
  items,
  activeId,
  onSelect,
  collapsed: controlledCollapsed,
  onCollapsedChange,
  header,
  footer,
  className,
}: CollapsibleSidebarProps) {
  const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(false);
  const isControlled = controlledCollapsed !== undefined;
  const collapsed = isControlled ? controlledCollapsed : uncontrolledCollapsed;

  const toggle = (): void => {
    const next = !collapsed;
    if (!isControlled) setUncontrolledCollapsed(next);
    onCollapsedChange?.(next);
  };

  return (
    <aside
      aria-label="Workspace navigation"
      data-slot="shell-sidebar"
      data-collapsed={collapsed ? 'true' : 'false'}
      className={cn(className)}
    >
      <div data-slot="shell-sidebar-top">
        {!collapsed && header ? <div data-slot="shell-sidebar-header">{header}</div> : null}
        <button
          type="button"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          data-slot="data-table-toolbtn"
          onClick={toggle}
        >
          {collapsed ? (
            <PanelLeftOpen size={14} aria-hidden="true" />
          ) : (
            <PanelLeftClose size={14} aria-hidden="true" />
          )}
        </button>
      </div>

      <nav data-slot="shell-sidebar-nav" aria-label="Sidebar links">
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              title={collapsed ? item.label : undefined}
              data-slot="shell-nav-item"
              data-active={isActive || undefined}
              onClick={() => {
                onSelect(item.id);
              }}
            >
              {item.icon ? <span aria-hidden="true">{item.icon}</span> : null}
              {!collapsed ? <span data-slot="shell-nav-label">{item.label}</span> : null}
              {!collapsed && item.badge ? (
                <span data-slot="badge" data-size="sm" data-variant="outline">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {!collapsed && footer ? <div data-slot="shell-sidebar-footer">{footer}</div> : null}
    </aside>
  );
}

export interface AppShellProps {
  readonly header?: ReactNode;
  readonly sidebar?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
}

export function AppShell({ header, sidebar, children, className }: AppShellProps) {
  return (
    <div data-slot="app-shell" className={cn(className)}>
      {header ? <div data-slot="app-shell-header">{header}</div> : null}
      <div data-slot="app-shell-body">
        {sidebar}
        <div data-slot="app-shell-main">{children}</div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. TreeView / FileTree — Accessible Hierarchical Tree Navigation
 * ============================================================================ */

export interface TreeNodeItem {
  readonly id: string;
  readonly label: string;
  readonly kind?: 'folder' | 'file';
  readonly meta?: string;
  readonly children?: readonly TreeNodeItem[];
}

export interface TreeViewProps {
  readonly nodes: readonly TreeNodeItem[];
  readonly selectedId?: string;
  readonly onSelect?: (node: TreeNodeItem) => void;
  readonly defaultExpandedIds?: readonly string[];
  readonly label?: string;
  readonly className?: string;
}

export function TreeView({
  nodes,
  selectedId,
  onSelect,
  defaultExpandedIds = [],
  label = 'Directory tree',
  className,
}: TreeViewProps) {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set(defaultExpandedIds));

  const toggleNode = (id: string): void => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderNodes = (list: readonly TreeNodeItem[], depth: number): ReactNode =>
    list.map((node) => {
      const hasChildren = Boolean(node.children && node.children.length > 0);
      const isFolder = node.kind === 'folder' || hasChildren;
      const isExpanded = expanded.has(node.id);
      const isSelected = selectedId === node.id;

      const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
        if (event.key === 'ArrowRight' && hasChildren && !isExpanded) {
          event.preventDefault();
          toggleNode(node.id);
        } else if (event.key === 'ArrowLeft' && hasChildren && isExpanded) {
          event.preventDefault();
          toggleNode(node.id);
        }
      };

      return (
        <li
          key={node.id}
          role="treeitem"
          aria-expanded={hasChildren ? isExpanded : undefined}
          aria-selected={isSelected}
          data-slot="tree-item"
        >
          <button
            type="button"
            data-slot="tree-row"
            data-selected={isSelected || undefined}
            style={{ paddingInlineStart: `${String(depth * 16 + 8)}px` }}
            onKeyDown={handleKeyDown}
            onClick={() => {
              if (hasChildren) toggleNode(node.id);
              onSelect?.(node);
            }}
          >
            <span data-slot="tree-chevron" aria-hidden="true">
              {hasChildren ? (
                isExpanded ? (
                  <ChevronDown size={13} />
                ) : (
                  <ChevronRight size={13} />
                )
              ) : (
                <span style={{ display: 'inline-block', width: 13 }} />
              )}
            </span>
            <span data-slot="tree-icon" aria-hidden="true">
              {isFolder ? (
                isExpanded ? (
                  <FolderOpen size={14} />
                ) : (
                  <Folder size={14} />
                )
              ) : (
                <FileCode2 size={14} />
              )}
            </span>
            <span data-slot="tree-label">{node.label}</span>
            {node.meta ? <span data-slot="tree-meta">{node.meta}</span> : null}
          </button>
          {hasChildren && isExpanded && node.children ? (
            <ul role="group" data-slot="tree-group">
              {renderNodes(node.children, depth + 1)}
            </ul>
          ) : null}
        </li>
      );
    });

  return (
    <ul role="tree" aria-label={label} data-slot="tree-view" className={cn(className)}>
      {renderNodes(nodes, 0)}
    </ul>
  );
}

/* ============================================================================
 * 4. ContextMenu — Right-Click & Shift+F10 Action Menu
 * ============================================================================ */

export interface ContextMenuItemDef {
  readonly id: string;
  readonly label: string;
  readonly shortcut?: string;
  readonly destructive?: boolean;
  readonly disabled?: boolean;
  readonly onSelect: () => void;
}

export interface ContextMenuProps {
  readonly items: readonly ContextMenuItemDef[];
  readonly children: ReactNode;
  readonly className?: string;
}

export function ContextMenu({ items, children, className }: ContextMenuProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ x: number; y: number }>({ x: 12, y: 12 });
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: globalThis.MouseEvent): void => {
      if (
        wrapRef.current &&
        event.target instanceof Node &&
        !wrapRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: globalThis.KeyboardEvent): void => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleContextMenu = (event: MouseEvent<HTMLDivElement>): void => {
    event.preventDefault();
    const rect = wrapRef.current?.getBoundingClientRect();
    setCoords({
      x: rect ? Math.max(8, event.clientX - rect.left) : 12,
      y: rect ? Math.max(8, event.clientY - rect.top) : 12,
    });
    setOpen(true);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if ((event.shiftKey && event.key === 'F10') || event.key === 'ContextMenu') {
      event.preventDefault();
      setCoords({ x: 16, y: 16 });
      setOpen(true);
    }
  };

  return (
    <div
      ref={wrapRef}
      tabIndex={0}
      data-slot="context-menu-target"
      className={cn(className)}
      onContextMenu={handleContextMenu}
      onKeyDown={handleKeyDown}
    >
      {children}
      {open ? (
        <div
          role="menu"
          aria-label="Context actions"
          data-slot="context-menu-panel"
          style={{
            insetInlineStart: `${String(coords.x)}px`,
            insetBlockStart: `${String(coords.y)}px`,
          }}
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              data-slot="dropdown-item"
              data-destructive={item.destructive || undefined}
              onClick={() => {
                item.onSelect();
                setOpen(false);
              }}
            >
              <span>{item.label}</span>
              {item.shortcut ? <kbd data-slot="kbd">{item.shortcut}</kbd> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * 5. HoverCard — Hover & Keyboard-Focus Rich Preview Card
 * ============================================================================ */

export interface HoverCardProps {
  readonly trigger: ReactNode;
  readonly content: ReactNode;
  readonly className?: string;
}

export function HoverCard({ trigger, content, className }: HoverCardProps) {
  const [open, setOpen] = useState(false);

  return (
    <span
      data-slot="hover-card"
      className={cn(className)}
      onMouseEnter={() => {
        setOpen(true);
      }}
      onMouseLeave={() => {
        setOpen(false);
      }}
      onFocus={() => {
        setOpen(true);
      }}
      onBlur={() => {
        setOpen(false);
      }}
    >
      <span data-slot="hover-card-trigger">{trigger}</span>
      {open ? (
        <span role="dialog" aria-label="Preview details" data-slot="hover-card-content">
          {content}
        </span>
      ) : null}
    </span>
  );
}
