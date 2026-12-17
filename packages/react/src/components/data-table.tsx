'use client';

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Columns3,
  Download,
  Search,
} from 'lucide-react';
import {
  forwardRef,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type TableHTMLAttributes,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
  type UIEvent,
} from 'react';

import { cn } from '../lib/cn.js';

/* ---- Composable Semantic Table Primitives ---- */

export const Table = forwardRef<HTMLTableElement, TableHTMLAttributes<HTMLTableElement>>(
  function Table({ className, ...props }, ref) {
    return (
      <div data-slot="table-container">
        <table ref={ref} data-slot="table" className={cn(className)} {...props} />
      </div>
    );
  },
);

export const TableHeader = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(function TableHeader({ className, ...props }, ref) {
  return <thead ref={ref} data-slot="table-header" className={cn(className)} {...props} />;
});

export const TableBody = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(function TableBody({ className, ...props }, ref) {
  return <tbody ref={ref} data-slot="table-body" className={cn(className)} {...props} />;
});

export const TableFooter = forwardRef<
  HTMLTableSectionElement,
  HTMLAttributes<HTMLTableSectionElement>
>(function TableFooter({ className, ...props }, ref) {
  return <tfoot ref={ref} data-slot="table-footer" className={cn(className)} {...props} />;
});

export const TableRow = forwardRef<HTMLTableRowElement, HTMLAttributes<HTMLTableRowElement>>(
  function TableRow({ className, ...props }, ref) {
    return <tr ref={ref} data-slot="table-row" className={cn(className)} {...props} />;
  },
);

export const TableHead = forwardRef<HTMLTableCellElement, ThHTMLAttributes<HTMLTableCellElement>>(
  function TableHead({ className, ...props }, ref) {
    return <th ref={ref} data-slot="table-head" className={cn(className)} {...props} />;
  },
);

export const TableCell = forwardRef<HTMLTableCellElement, TdHTMLAttributes<HTMLTableCellElement>>(
  function TableCell({ className, ...props }, ref) {
    return <td ref={ref} data-slot="table-cell" className={cn(className)} {...props} />;
  },
);

export const TableCaption = forwardRef<
  HTMLTableCaptionElement,
  HTMLAttributes<HTMLTableCaptionElement>
>(function TableCaption({ className, ...props }, ref) {
  return <caption ref={ref} data-slot="table-caption" className={cn(className)} {...props} />;
});

/* ---- Pure Virtualization & CSV Utilities ---- */

export interface VirtualWindow {
  readonly startIndex: number;
  readonly endIndex: number;
  readonly paddingTop: number;
  readonly paddingBottom: number;
}

/**
 * Pure windowed row range calculation for large datasets (1k–100k+ rows).
 */
export function computeVirtualWindow(
  totalCount: number,
  scrollTop: number,
  viewportHeight: number,
  rowHeight: number,
  overscan = 6,
): VirtualWindow {
  if (totalCount <= 0 || rowHeight <= 0) {
    return { startIndex: 0, endIndex: 0, paddingTop: 0, paddingBottom: 0 };
  }
  const safeScroll = Math.max(0, scrollTop);
  const visibleCount = Math.max(1, Math.ceil(viewportHeight / rowHeight));
  const rawStart = Math.floor(safeScroll / rowHeight);
  const startIndex = Math.max(0, rawStart - overscan);
  const endIndex = Math.min(totalCount, rawStart + visibleCount + overscan);
  const paddingTop = startIndex * rowHeight;
  const paddingBottom = Math.max(0, (totalCount - endIndex) * rowHeight);
  return { startIndex, endIndex, paddingTop, paddingBottom };
}

/**
 * Neutralizes spreadsheet formula injection (`=`, `+`, `-`, `@`, tab, CR) and quotes CSV fields.
 */
export function escapeCsvCell(raw: string | number | boolean | null | undefined): string {
  if (raw === null || raw === undefined) return '';
  let text = String(raw);
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function buildCsvString<T>(
  rows: readonly T[],
  columns: readonly DataTableColumn<T>[],
): string {
  const headerLine = columns
    .map((col) => escapeCsvCell(typeof col.header === 'string' ? col.header : col.id))
    .join(',');
  const dataLines = rows.map((row) =>
    columns.map((col) => escapeCsvCell(col.accessor(row))).join(','),
  );
  return [headerLine, ...dataLines].join('\n');
}

/* ---- Enterprise DataTable ---- */

export type SortDirection = 'asc' | 'desc';

export interface DataTableSortState {
  readonly columnId: string;
  readonly direction: SortDirection;
}

export interface DataTableColumn<T> {
  readonly id: string;
  readonly header: ReactNode;
  readonly accessor: (row: T) => string | number | boolean | null | undefined;
  readonly cell?: (row: T) => ReactNode;
  readonly sortable?: boolean;
  readonly align?: 'start' | 'center' | 'end';
  readonly defaultHidden?: boolean;
  readonly width?: string;
}

export interface DataTableProps<T> {
  readonly data: readonly T[];
  readonly columns: readonly DataTableColumn<T>[];
  readonly getRowId: (row: T, index: number) => string;
  readonly searchable?: boolean;
  readonly searchPlaceholder?: string;
  readonly selectable?: boolean;
  readonly selectedRowIds?: readonly string[];
  readonly onSelectedRowIdsChange?: (ids: readonly string[]) => void;
  readonly renderBulkActions?: (
    selectedRows: readonly T[],
    clearSelection: () => void,
  ) => ReactNode;
  readonly renderExpandedRow?: (row: T) => ReactNode;
  readonly pageSize?: number;
  readonly pageSizeOptions?: readonly number[];
  /** Enable server-side mode (data represents only the current server page; no client slice/sort). */
  readonly manualMode?: boolean;
  readonly totalRowCount?: number;
  readonly page?: number;
  readonly onPageChange?: (page: number) => void;
  readonly onSortChange?: (sort: DataTableSortState | null) => void;
  readonly onSearchChange?: (query: string) => void;
  /** Enable windowed row virtualization for very large datasets (disables pagination slice). */
  readonly virtualized?: boolean;
  readonly rowHeight?: number;
  readonly viewportHeight?: number;
  readonly overscan?: number;
  readonly loading?: boolean;
  readonly error?: ReactNode;
  readonly emptyMessage?: ReactNode;
  readonly stickyHeader?: boolean;
  readonly density?: 'compact' | 'comfortable' | 'spacious';
  readonly enableColumnVisibility?: boolean;
  readonly enableCsvExport?: boolean;
  readonly csvFilename?: string;
  readonly caption?: string;
  readonly className?: string;
}

export function DataTable<T>({
  data,
  columns,
  getRowId,
  searchable = true,
  searchPlaceholder = 'Search records...',
  selectable = false,
  selectedRowIds: controlledSelection,
  onSelectedRowIdsChange,
  renderBulkActions,
  renderExpandedRow,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [10, 25, 50],
  manualMode = false,
  totalRowCount,
  page: controlledPage,
  onPageChange,
  onSortChange,
  onSearchChange,
  virtualized = false,
  rowHeight = 40,
  viewportHeight = 360,
  overscan = 6,
  loading = false,
  error,
  emptyMessage = 'No matching records found.',
  stickyHeader = false,
  density: initialDensity = 'comfortable',
  enableColumnVisibility = true,
  enableCsvExport = true,
  csvFilename = 'monarch-export.csv',
  caption,
  className,
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<DataTableSortState | null>(null);
  const [uncontrolledPage, setUncontrolledPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [density, setDensity] = useState(initialDensity);
  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);
  const [hiddenCols, setHiddenCols] = useState<ReadonlySet<string>>(
    () => new Set(columns.filter((c) => c.defaultHidden).map((c) => c.id)),
  );
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [uncontrolledSelected, setUncontrolledSelected] = useState<readonly string[]>([]);

  const isSelectionControlled = controlledSelection !== undefined;
  const selectedIds = isSelectionControlled ? controlledSelection : uncontrolledSelected;
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const page = controlledPage ?? uncontrolledPage;

  const setPage = (nextPage: number): void => {
    if (controlledPage === undefined) setUncontrolledPage(nextPage);
    onPageChange?.(nextPage);
  };

  const updateSelection = (next: readonly string[]): void => {
    if (!isSelectionControlled) setUncontrolledSelected(next);
    onSelectedRowIdsChange?.(next);
  };

  const visibleColumns = useMemo(
    () => columns.filter((col) => !hiddenCols.has(col.id)),
    [columns, hiddenCols],
  );

  const indexedRows = useMemo(
    () => data.map((row, idx) => ({ id: getRowId(row, idx), row })),
    [data, getRowId],
  );

  const filteredRows = useMemo(() => {
    if (manualMode) return indexedRows;
    const q = query.trim().toLowerCase();
    if (!q) return indexedRows;
    return indexedRows.filter(({ row }) =>
      columns.some((col) => {
        const val = col.accessor(row);
        return val !== null && val !== undefined && String(val).toLowerCase().includes(q);
      }),
    );
  }, [columns, indexedRows, manualMode, query]);

  const sortedRows = useMemo(() => {
    if (manualMode || !sort) return filteredRows;
    const col = columns.find((c) => c.id === sort.columnId);
    if (!col) return filteredRows;
    const copy = [...filteredRows];
    copy.sort((a, b) => {
      const av = col.accessor(a.row);
      const bv = col.accessor(b.row);
      if (av === bv) return 0;
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      const cmp =
        typeof av === 'number' && typeof bv === 'number'
          ? av - bv
          : String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sort.direction === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [columns, filteredRows, manualMode, sort]);

  const effectiveTotalCount = manualMode ? (totalRowCount ?? sortedRows.length) : sortedRows.length;
  const totalPages = Math.max(1, Math.ceil(effectiveTotalCount / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * pageSize;

  const virtualWin = useMemo(
    () =>
      virtualized
        ? computeVirtualWindow(sortedRows.length, scrollTop, viewportHeight, rowHeight, overscan)
        : null,
    [overscan, rowHeight, scrollTop, sortedRows.length, viewportHeight, virtualized],
  );

  const renderedRows = useMemo(() => {
    if (virtualized && virtualWin) {
      return sortedRows.slice(virtualWin.startIndex, virtualWin.endIndex);
    }
    if (manualMode) return sortedRows;
    return sortedRows.slice(pageStart, pageStart + pageSize);
  }, [manualMode, pageSize, pageStart, sortedRows, virtualWin, virtualized]);

  const allPageSelected =
    renderedRows.length > 0 && renderedRows.every((item) => selectedSet.has(item.id));

  const selectedRowObjects = useMemo(
    () => indexedRows.filter((item) => selectedSet.has(item.id)).map((item) => item.row),
    [indexedRows, selectedSet],
  );

  const toggleSort = (columnId: string): void => {
    const nextSort: DataTableSortState | null =
      !sort || sort.columnId !== columnId
        ? { columnId, direction: 'asc' }
        : sort.direction === 'asc'
          ? { columnId, direction: 'desc' }
          : null;
    setSort(nextSort);
    onSortChange?.(nextSort);
  };

  const toggleRowSelection = (id: string): void => {
    if (selectedSet.has(id)) {
      updateSelection(selectedIds.filter((entry) => entry !== id));
    } else {
      updateSelection([...selectedIds, id]);
    }
  };

  const toggleAllOnPage = (): void => {
    if (allPageSelected) {
      const pageIdSet = new Set(renderedRows.map((item) => item.id));
      updateSelection(selectedIds.filter((id) => !pageIdSet.has(id)));
    } else {
      const merged = new Set(selectedIds);
      for (const item of renderedRows) merged.add(item.id);
      updateSelection(Array.from(merged));
    }
  };

  const handleExportCsv = (): void => {
    const exportTarget =
      selectedRowObjects.length > 0 ? selectedRowObjects : sortedRows.map((item) => item.row);
    const csv = buildCsvString(exportTarget, visibleColumns);
    if (typeof window === 'undefined' || typeof Blob === 'undefined') return;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = csvFilename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleContainerScroll = (event: UIEvent<HTMLDivElement>): void => {
    if (virtualized) {
      setScrollTop(event.currentTarget.scrollTop);
    }
  };

  const colSpanCount = visibleColumns.length + (selectable ? 1 : 0) + (renderExpandedRow ? 1 : 0);

  return (
    <div
      data-slot="data-table"
      data-virtualized={virtualized ? 'true' : undefined}
      data-mc-density={density !== 'comfortable' ? density : undefined}
      className={cn(className)}
    >
      <div data-slot="data-table-toolbar">
        {searchable ? (
          <div data-slot="data-table-search">
            <Search aria-hidden="true" size={14} />
            <input
              type="search"
              value={query}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              onChange={(event) => {
                const next = event.target.value;
                setQuery(next);
                setPage(1);
                onSearchChange?.(next);
              }}
            />
          </div>
        ) : (
          <span />
        )}

        <div data-slot="data-table-controls">
          <select
            aria-label="Row density"
            data-slot="data-table-select"
            value={density}
            onChange={(event) => {
              const val = event.target.value;
              if (val === 'compact' || val === 'comfortable' || val === 'spacious') {
                setDensity(val);
              }
            }}
          >
            <option value="compact">Compact</option>
            <option value="comfortable">Comfortable</option>
            <option value="spacious">Spacious</option>
          </select>

          {enableColumnVisibility ? (
            <div data-slot="data-table-colmenu-wrap">
              <button
                type="button"
                data-slot="data-table-toolbtn"
                aria-expanded={showColumnMenu}
                onClick={() => {
                  setShowColumnMenu((prev) => !prev);
                }}
              >
                <Columns3 aria-hidden="true" size={14} />
                Columns
              </button>
              {showColumnMenu ? (
                <div data-slot="data-table-colmenu" role="menu">
                  {columns.map((col) => {
                    const checked = !hiddenCols.has(col.id);
                    return (
                      <label key={col.id} data-slot="data-table-colmenu-item">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            setHiddenCols((prev) => {
                              const next = new Set(prev);
                              if (next.has(col.id)) next.delete(col.id);
                              else if (visibleColumns.length > 1) next.add(col.id);
                              return next;
                            });
                          }}
                        />
                        <span>{typeof col.header === 'string' ? col.header : col.id}</span>
                      </label>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : null}

          {enableCsvExport ? (
            <button
              type="button"
              data-slot="data-table-toolbtn"
              onClick={handleExportCsv}
              disabled={sortedRows.length === 0}
            >
              <Download aria-hidden="true" size={14} />
              {selectedRowObjects.length > 0
                ? `Export (${String(selectedRowObjects.length)})`
                : 'CSV'}
            </button>
          ) : null}
        </div>
      </div>

      {selectable && selectedRowObjects.length > 0 ? (
        <div data-slot="data-table-bulk" role="region" aria-label="Selected rows actions">
          <span>
            <strong>{String(selectedRowObjects.length)}</strong> selected
          </span>
          <div data-slot="data-table-bulk-actions">
            {renderBulkActions?.(selectedRowObjects, () => {
              updateSelection([]);
            })}
            <button
              type="button"
              data-slot="data-table-toolbtn"
              onClick={() => {
                updateSelection([]);
              }}
            >
              Clear
            </button>
          </div>
        </div>
      ) : null}

      <div
        data-slot="table-container"
        data-sticky-header={stickyHeader || virtualized ? 'true' : undefined}
        style={
          virtualized ? { maxHeight: `${String(viewportHeight)}px`, overflowY: 'auto' } : undefined
        }
        onScroll={handleContainerScroll}
      >
        <table data-slot="table">
          {caption ? <caption data-slot="table-caption">{caption}</caption> : null}
          <thead data-slot="table-header">
            <tr data-slot="table-row">
              {renderExpandedRow ? (
                <th data-slot="table-head" style={{ width: '2.5rem' }}>
                  <span className="mc-sr-only">Expand row</span>
                </th>
              ) : null}
              {selectable ? (
                <th data-slot="table-head" style={{ width: '2.5rem' }}>
                  <input
                    type="checkbox"
                    aria-label="Select all rows on page"
                    checked={allPageSelected}
                    onChange={toggleAllOnPage}
                  />
                </th>
              ) : null}
              {visibleColumns.map((col) => {
                const isSorted = sort?.columnId === col.id;
                const ariaSort = isSorted
                  ? sort.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : undefined;
                return (
                  <th
                    key={col.id}
                    data-slot="table-head"
                    data-align={col.align ?? 'start'}
                    aria-sort={ariaSort}
                    style={col.width ? { width: col.width } : undefined}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        data-slot="data-table-sort"
                        onClick={() => {
                          toggleSort(col.id);
                        }}
                      >
                        <span>{col.header}</span>
                        {isSorted ? (
                          sort.direction === 'asc' ? (
                            <ArrowUp aria-hidden="true" size={13} />
                          ) : (
                            <ArrowDown aria-hidden="true" size={13} />
                          )
                        ) : (
                          <ArrowUpDown aria-hidden="true" size={13} />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody data-slot="table-body">
            {loading ? (
              <tr data-slot="table-row">
                <td colSpan={colSpanCount} data-slot="table-empty">
                  Loading records...
                </td>
              </tr>
            ) : error ? (
              <tr data-slot="table-row">
                <td colSpan={colSpanCount} data-slot="table-empty" role="alert">
                  {error}
                </td>
              </tr>
            ) : renderedRows.length === 0 ? (
              <tr data-slot="table-row">
                <td colSpan={colSpanCount} data-slot="table-empty">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              <>
                {virtualWin && virtualWin.paddingTop > 0 ? (
                  <tr aria-hidden="true">
                    <td
                      colSpan={colSpanCount}
                      style={{ height: `${String(virtualWin.paddingTop)}px`, padding: 0 }}
                    />
                  </tr>
                ) : null}
                {renderedRows.map(({ id, row }) => {
                  const isSelected = selectedSet.has(id);
                  const isExpanded = expandedIds.has(id);
                  return (
                    <FragmentRow
                      key={id}
                      rowId={id}
                      row={row}
                      visibleColumns={visibleColumns}
                      selectable={selectable}
                      isSelected={isSelected}
                      onToggleSelect={() => {
                        toggleRowSelection(id);
                      }}
                      renderExpandedRow={renderExpandedRow}
                      isExpanded={isExpanded}
                      onToggleExpand={() => {
                        setExpandedIds((prev) => {
                          const next = new Set(prev);
                          if (next.has(id)) next.delete(id);
                          else next.add(id);
                          return next;
                        });
                      }}
                      colSpanCount={colSpanCount}
                    />
                  );
                })}
                {virtualWin && virtualWin.paddingBottom > 0 ? (
                  <tr aria-hidden="true">
                    <td
                      colSpan={colSpanCount}
                      style={{ height: `${String(virtualWin.paddingBottom)}px`, padding: 0 }}
                    />
                  </tr>
                ) : null}
              </>
            )}
          </tbody>
        </table>
      </div>

      <div data-slot="data-table-footer">
        <div data-slot="data-table-summary" className="mc-tabular-nums">
          {virtualized
            ? `${String(renderedRows.length)} rendered / ${String(effectiveTotalCount)} total rows (virtualized)`
            : effectiveTotalCount === 0
              ? '0 records'
              : `Showing ${String(pageStart + 1)}–${String(Math.min(pageStart + pageSize, effectiveTotalCount))} of ${String(effectiveTotalCount)}`}
        </div>
        {!virtualized ? (
          <div data-slot="data-table-pager">
            <select
              aria-label="Rows per page"
              data-slot="data-table-select"
              value={String(pageSize)}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={String(opt)}>
                  {String(opt)} / page
                </option>
              ))}
            </select>
            <button
              type="button"
              data-slot="data-table-toolbtn"
              disabled={safePage <= 1}
              onClick={() => {
                setPage(safePage - 1);
              }}
            >
              Prev
            </button>
            <span className="mc-tabular-nums">
              {String(safePage)} / {String(totalPages)}
            </span>
            <button
              type="button"
              data-slot="data-table-toolbtn"
              disabled={safePage >= totalPages}
              onClick={() => {
                setPage(safePage + 1);
              }}
            >
              Next
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

interface FragmentRowProps<T> {
  readonly rowId: string;
  readonly row: T;
  readonly visibleColumns: readonly DataTableColumn<T>[];
  readonly selectable: boolean;
  readonly isSelected: boolean;
  readonly onToggleSelect: () => void;
  readonly renderExpandedRow: ((row: T) => ReactNode) | undefined;
  readonly isExpanded: boolean;
  readonly onToggleExpand: () => void;
  readonly colSpanCount: number;
}

function FragmentRow<T>({
  rowId,
  row,
  visibleColumns,
  selectable,
  isSelected,
  onToggleSelect,
  renderExpandedRow,
  isExpanded,
  onToggleExpand,
  colSpanCount,
}: FragmentRowProps<T>) {
  return (
    <>
      <tr data-slot="table-row" data-selected={isSelected ? 'true' : undefined}>
        {renderExpandedRow ? (
          <td data-slot="table-cell">
            <button
              type="button"
              aria-expanded={isExpanded}
              aria-label={isExpanded ? 'Collapse row details' : 'Expand row details'}
              data-slot="data-table-expand"
              onClick={onToggleExpand}
            >
              {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
          </td>
        ) : null}
        {selectable ? (
          <td data-slot="table-cell">
            <input
              type="checkbox"
              aria-label={`Select row ${rowId}`}
              checked={isSelected}
              onChange={onToggleSelect}
            />
          </td>
        ) : null}
        {visibleColumns.map((col) => {
          const val = col.accessor(row);
          return (
            <td key={col.id} data-slot="table-cell" data-align={col.align ?? 'start'}>
              {col.cell ? col.cell(row) : val !== null && val !== undefined ? String(val) : '—'}
            </td>
          );
        })}
      </tr>
      {renderExpandedRow && isExpanded ? (
        <tr data-slot="table-row" data-expanded="true">
          <td colSpan={colSpanCount} data-slot="table-expanded-cell">
            {renderExpandedRow(row)}
          </td>
        </tr>
      ) : null}
    </>
  );
}
