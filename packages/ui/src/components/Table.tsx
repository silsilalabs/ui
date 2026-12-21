import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { Text } from '../foundations/Text.js';
import { cx } from '../lib/variants.js';
import { Checkbox } from './Checkbox.js';
import { EmptyState } from './EmptyState.js';
import { Skeleton } from './Skeleton.js';

export type SortDirection = 'asc' | 'desc';

export interface TableSortState {
  readonly columnId: string;
  readonly direction: SortDirection;
}

export interface TableColumn<T> {
  readonly id: string;
  readonly header: ReactNode;
  readonly cell: (row: T) => ReactNode;
  readonly align?: 'start' | 'end';
  readonly sortable?: boolean;
  /** Marks the primary title column shown first in the phone card layout. */
  readonly primary?: boolean;
  /** Hide this column from the compact phone card pairs if redundant. */
  readonly hideOnPhone?: boolean;
  /** Starting width in CSS pixels. Columns without one share the remaining space. */
  readonly width?: number;
  /** Narrowest width a resize can reach, in CSS pixels. Defaults to 64. */
  readonly minWidth?: number;
  /** Widest width a resize can reach, in CSS pixels. Defaults to 960. */
  readonly maxWidth?: number;
  /**
   * Lets people drag (or use the arrow keys on) the column's edge to change its width.
   * Defaults to the table's `resizableColumns`.
   */
  readonly resizable?: boolean;
}

export interface TableGroup<T> {
  readonly id: string;
  /** Group header content, e.g. a date or category name. */
  readonly label: ReactNode;
  /** Optional trailing content in the group header, e.g. a subtotal. */
  readonly summary?: ReactNode;
  readonly rows: readonly T[];
}

export interface TableProps<T> {
  readonly columns: readonly TableColumn<T>[];
  /** Flat rows. Ignored when `groups` is given. */
  readonly rows?: readonly T[];
  /**
   * Grouped rows: each group renders a header row (a <th scope="rowgroup"> in its own
   * <tbody>, or a labelled group of cards on phone) followed by its child rows.
   */
  readonly groups?: readonly TableGroup<T>[];
  readonly getRowId: (row: T) => string;
  readonly ariaLabel: string;
  readonly stickyHeader?: boolean;
  readonly sort?: TableSortState | null;
  readonly onSortChange?: (next: TableSortState) => void;
  readonly selectable?: boolean;
  readonly selectedIds?: readonly string[];
  readonly onSelectionChange?: (ids: string[]) => void;
  /**
   * Shift+click or Shift+Space on a row's checkbox selects (or clears) every row
   * between it and the last row toggled. Defaults to `true`.
   */
  readonly rangeSelection?: boolean;
  /** Actions shown inside the bulk-selection bar when 1+ rows are selected. */
  readonly bulkActions?: ReactNode;
  /** Row-level trailing actions (e.g. ActionMenu). */
  readonly rowActions?: (row: T) => ReactNode;
  readonly loading?: boolean;
  readonly skeletonRows?: number;
  readonly emptyState?: ReactNode;
  readonly onRowClick?: (row: T) => void;
  /**
   * Turns on column resizing for every column that doesn't set `resizable: false`.
   * Defaults to `false`; a column can also opt in on its own with `resizable: true`.
   */
  readonly resizableColumns?: boolean;
  /** Controlled column widths in CSS pixels, keyed by column id. */
  readonly columnWidths?: Readonly<Record<string, number>>;
  /** Called when a resize finishes (pointer up, or each arrow key press). */
  readonly onColumnResize?: (columnId: string, width: number) => void;
  /** Force a specific layout or adapt responsively at 640px (default). */
  readonly layout?: 'responsive' | 'table' | 'cards';
  readonly className?: string;
}

function useIsPhone(): boolean {
  const [phone, setPhone] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 639px)').matches
      : false,
  );
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 639px)');
    setPhone(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPhone(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return phone;
}

const MIN_COLUMN_WIDTH = 64;
const MAX_COLUMN_WIDTH = 960;
const RESIZE_STEP = 16;
const RESIZE_STEP_LARGE = 64;

export function Table<T>({
  columns,
  rows: flatRows = [],
  groups,
  getRowId,
  ariaLabel,
  stickyHeader = true,
  sort = null,
  onSortChange,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  rangeSelection = true,
  bulkActions,
  rowActions,
  loading = false,
  skeletonRows = 5,
  emptyState,
  onRowClick,
  layout = 'responsive',
  resizableColumns = false,
  columnWidths,
  onColumnResize,
  className,
}: TableProps<T>) {
  const { t } = useMessages();
  const isPhone = useIsPhone();
  const showCards = layout === 'cards' || (layout === 'responsive' && isPhone);
  const groupIdPrefix = useId();
  const rows: readonly T[] = groups ? groups.flatMap((g) => g.rows) : flatRows;

  // Column resizing. Widths live in state (seeded from each column's `width`) unless the
  // app controls them with `columnWidths`.
  const isResizable = (col: TableColumn<T>) => col.resizable ?? resizableColumns;
  const anyResizable = columns.some(isResizable);
  const [ownWidths, setOwnWidths] = useState<Record<string, number>>({});
  // Rendered widths, read after layout, so the resize handle can announce a real value
  // before anyone has resized.
  const [measured, setMeasured] = useState<Record<string, number>>({});
  const headerRefs = useRef(new Map<string, HTMLTableCellElement>());
  const widthOf = (col: TableColumn<T>): number | undefined =>
    columnWidths?.[col.id] ?? ownWidths[col.id] ?? col.width;
  const clampWidth = (col: TableColumn<T>, width: number) =>
    Math.round(
      Math.min(col.maxWidth ?? MAX_COLUMN_WIDTH, Math.max(col.minWidth ?? MIN_COLUMN_WIDTH, width)),
    );
  const currentWidth = (col: TableColumn<T>) =>
    widthOf(col) ??
    headerRefs.current.get(col.id)?.getBoundingClientRect().width ??
    col.minWidth ??
    MIN_COLUMN_WIDTH;

  function applyWidth(col: TableColumn<T>, width: number, commit: boolean) {
    const next = clampWidth(col, width);
    setOwnWidths((prev) => (prev[col.id] === next ? prev : { ...prev, [col.id]: next }));
    if (commit) onColumnResize?.(col.id, next);
    return next;
  }

  const dragRef = useRef<{ id: string; startX: number; startWidth: number; sign: number } | null>(
    null,
  );

  useEffect(() => {
    if (!anyResizable) return;
    const next: Record<string, number> = {};
    headerRefs.current.forEach((el, id) => {
      const w = Math.round(el.getBoundingClientRect().width);
      if (w > 0) next[id] = w;
    });
    setMeasured((prev) =>
      Object.keys(next).length === Object.keys(prev).length &&
      Object.entries(next).every(([k, v]) => prev[k] === v)
        ? prev
        : next,
    );
  });

  function isRtl(el: Element) {
    return typeof window !== 'undefined' && window.getComputedStyle(el).direction === 'rtl';
  }

  function onResizePointerDown(col: TableColumn<T>, e: ReactPointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    // Freeze every column at its rendered width first, so the others don't jump.
    for (const other of columns) {
      if (widthOf(other) === undefined) {
        const rendered = headerRefs.current.get(other.id)?.getBoundingClientRect().width;
        if (rendered) setOwnWidths((prev) => ({ ...prev, [other.id]: Math.round(rendered) }));
      }
    }
    dragRef.current = {
      id: col.id,
      startX: e.clientX,
      startWidth: currentWidth(col),
      sign: isRtl(e.currentTarget) ? -1 : 1,
    };
  }

  function onResizePointerMove(col: TableColumn<T>, e: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== col.id) return;
    applyWidth(col, drag.startWidth + (e.clientX - drag.startX) * drag.sign, false);
  }

  function onResizePointerUp(col: TableColumn<T>, e: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== col.id) return;
    dragRef.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    applyWidth(col, drag.startWidth + (e.clientX - drag.startX) * drag.sign, true);
  }

  function onResizeKeyDown(col: TableColumn<T>, e: ReactKeyboardEvent<HTMLDivElement>) {
    const step = e.shiftKey ? RESIZE_STEP_LARGE : RESIZE_STEP;
    const grow = isRtl(e.currentTarget) ? 'ArrowLeft' : 'ArrowRight';
    const shrink = grow === 'ArrowRight' ? 'ArrowLeft' : 'ArrowRight';
    let next: number | null = null;
    if (e.key === grow || e.key === 'ArrowUp') next = currentWidth(col) + step;
    else if (e.key === shrink || e.key === 'ArrowDown') next = currentWidth(col) - step;
    else if (e.key === 'Home') next = col.minWidth ?? MIN_COLUMN_WIDTH;
    else if (e.key === 'End') next = col.maxWidth ?? MAX_COLUMN_WIDTH;
    if (next === null) return;
    e.preventDefault();
    e.stopPropagation();
    applyWidth(col, next, true);
  }

  function resetWidth(col: TableColumn<T>) {
    setOwnWidths((prev) => {
      const { [col.id]: _removed, ...rest } = prev;
      return rest;
    });
    if (col.width !== undefined) onColumnResize?.(col.id, clampWidth(col, col.width));
  }

  const selectedSet = new Set(selectedIds);
  const allRowIds = rows.map(getRowId);
  const selectedCount = allRowIds.filter((id) => selectedSet.has(id)).length;
  const allSelected = rows.length > 0 && selectedCount === rows.length;
  const someSelected = selectedCount > 0 && !allSelected;

  function toggleAll(checked: boolean) {
    if (!onSelectionChange) return;
    onSelectionChange(checked ? [...allRowIds] : []);
  }

  // Shift+click (or Shift+Space) on a row's checkbox applies the same state to every
  // row between it and the last row toggled, like a file list.
  const anchorRef = useRef<string | null>(null);
  const shiftRef = useRef(false);
  const rememberShift = (event: { shiftKey: boolean }) => {
    shiftRef.current = event.shiftKey;
  };

  function toggleRow(id: string, checked: boolean) {
    if (!onSelectionChange) return;
    const next = new Set(selectedIds);
    const anchor = anchorRef.current;
    let range = [id];
    if (rangeSelection && shiftRef.current && anchor !== null && anchor !== id) {
      const from = allRowIds.indexOf(anchor);
      const to = allRowIds.indexOf(id);
      if (from !== -1 && to !== -1) {
        range = allRowIds.slice(Math.min(from, to), Math.max(from, to) + 1);
      }
    }
    for (const rowId of range) {
      if (checked) next.add(rowId);
      else next.delete(rowId);
    }
    anchorRef.current = id;
    shiftRef.current = false;
    onSelectionChange(
      allRowIds
        .filter((rowId) => next.has(rowId))
        .concat(Array.from(next).filter((rowId) => !allRowIds.includes(rowId))),
    );
  }

  function handleSort(columnId: string) {
    if (!onSortChange) return;
    if (sort && sort.columnId === columnId) {
      onSortChange({ columnId, direction: sort.direction === 'asc' ? 'desc' : 'asc' });
    } else {
      onSortChange({ columnId, direction: 'asc' });
    }
  }

  if (!loading && rows.length === 0) {
    return (
      <div
        className={cx(
          'sl-table-wrap',
          layout === 'responsive' && 'sl-table-wrap--responsive',
          className,
        )}
      >
        {emptyState ?? <EmptyState variant="no-results" />}
      </div>
    );
  }

  const primaryCol = columns.find((c) => c.primary) ?? columns[0];
  const detailCols = columns.filter((c) => c !== primaryCol && !c.hideOnPhone);

  const columnCount = columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0);

  function renderCard(row: T) {
    const id = getRowId(row);
    const selected = selectedSet.has(id);
    return (
      <div
        key={id}
        role="listitem"
        className={cx('sl-table-card', selected && 'sl-table-card--selected')}
        onClick={onRowClick ? () => onRowClick(row) : undefined}
      >
        <div className="sl-table-card__header">
          <div className="sl-table-card__title">
            {selectable && (
              <div
                onClick={(e) => e.stopPropagation()}
                onPointerDownCapture={rememberShift}
                onKeyDownCapture={rememberShift}
              >
                <Checkbox
                  aria-label={t('table.selectRow')}
                  isSelected={selected}
                  onChange={(checked) => toggleRow(id, checked)}
                />
              </div>
            )}
            {primaryCol && (
              <Text as="span" variant="body" weight="semibold">
                {primaryCol.cell(row)}
              </Text>
            )}
          </div>
          {rowActions && <div onClick={(e) => e.stopPropagation()}>{rowActions(row)}</div>}
        </div>
        {detailCols.map((col) => (
          <div key={col.id} className="sl-table-card__pair">
            <Text as="span" variant="caption" tone="muted">
              {col.header}
            </Text>
            <Text as="span" variant="label">
              {col.cell(row)}
            </Text>
          </div>
        ))}
      </div>
    );
  }

  function renderRow(row: T) {
    const id = getRowId(row);
    const selected = selectedSet.has(id);
    return (
      <tr
        key={id}
        className={cx(selected && 'sl-table__row--selected')}
        onClick={onRowClick ? () => onRowClick(row) : undefined}
        style={onRowClick ? { cursor: 'pointer' } : undefined}
      >
        {selectable && (
          <td
            onClick={(e) => e.stopPropagation()}
            onPointerDownCapture={rememberShift}
            onKeyDownCapture={rememberShift}
          >
            <Checkbox
              aria-label={t('table.selectRow')}
              isSelected={selected}
              onChange={(checked) => toggleRow(id, checked)}
            />
          </td>
        )}
        {columns.map((col) => (
          <td key={col.id} className={cx(col.align === 'end' && 'sl-table__cell--end')}>
            {col.cell(row)}
          </td>
        ))}
        {rowActions && (
          <td className="sl-table__cell--end" onClick={(e) => e.stopPropagation()}>
            {rowActions(row)}
          </td>
        )}
      </tr>
    );
  }

  return (
    <div
      className={cx(
        'sl-table-wrap',
        layout === 'responsive' && 'sl-table-wrap--responsive',
        className,
      )}
    >
      {selectable && selectedCount > 0 && (
        <div className="sl-table-bulk" role="region" aria-live="polite">
          <Text as="span" variant="label" weight="semibold" tone="inherit">
            {t('table.selectedCount', { count: selectedCount })}
          </Text>
          {bulkActions !== undefined && (
            <div className="sl-inline sl-gap-2 sl-align-center">{bulkActions}</div>
          )}
        </div>
      )}

      {showCards ? (
        <div
          className="sl-table-cards"
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sl-space-3)' }}
          role={groups ? 'region' : 'list'}
          aria-label={ariaLabel}
        >
          {loading
            ? Array.from({ length: skeletonRows }, (_, idx) => (
                <div key={`sk-${idx}`} className="sl-table-card">
                  <Skeleton width="60%" height="1.125rem" />
                  <Skeleton width="40%" height="0.875rem" />
                  <Skeleton width="80%" height="0.875rem" />
                </div>
              ))
            : groups
              ? groups.map((group) => {
                  const headerId = `${groupIdPrefix}-${group.id}`;
                  return (
                    <div
                      key={group.id}
                      role="group"
                      aria-labelledby={headerId}
                      className="sl-table-cards__group"
                    >
                      <div id={headerId} className="sl-table-group-header">
                        <Text as="span" variant="label" weight="semibold">
                          {group.label}
                        </Text>
                        {group.summary !== undefined && (
                          <Text as="span" variant="label" tone="muted" tabular>
                            {group.summary}
                          </Text>
                        )}
                      </div>
                      <div role="list" className="sl-table-cards__list">
                        {group.rows.map(renderCard)}
                      </div>
                    </div>
                  );
                })
              : rows.map(renderCard)}
        </div>
      ) : (
        <div className="sl-table-scroll">
          <table
            aria-label={ariaLabel}
            className={cx(
              'sl-table',
              stickyHeader && 'sl-table--sticky',
              anyResizable && 'sl-table--resizable',
            )}
          >
            {anyResizable && (
              <colgroup>
                {selectable && <col style={{ inlineSize: '3rem' }} />}
                {columns.map((col) => {
                  const width = widthOf(col);
                  return (
                    <col
                      key={col.id}
                      style={width !== undefined ? { inlineSize: `${width}px` } : undefined}
                    />
                  );
                })}
                {rowActions && <col style={{ inlineSize: '4rem' }} />}
              </colgroup>
            )}
            <thead>
              <tr>
                {selectable && (
                  <th scope="col" style={{ inlineSize: '3rem' }}>
                    <Checkbox
                      aria-label={t('table.selectAll')}
                      isSelected={allSelected}
                      isIndeterminate={someSelected}
                      onChange={toggleAll}
                    />
                  </th>
                )}
                {columns.map((col) => {
                  const isSorted = sort?.columnId === col.id;
                  const ariaSort = col.sortable
                    ? isSorted
                      ? sort.direction === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                    : undefined;
                  return (
                    <th
                      key={col.id}
                      ref={(el) => {
                        if (el) headerRefs.current.set(col.id, el);
                        else headerRefs.current.delete(col.id);
                      }}
                      scope="col"
                      aria-sort={ariaSort}
                      className={cx(
                        col.align === 'end' && 'sl-table__cell--end',
                        isResizable(col) && 'sl-table__th--resizable',
                      )}
                    >
                      {col.sortable && onSortChange ? (
                        <button
                          type="button"
                          className="sl-table__sort-btn"
                          onClick={() => handleSort(col.id)}
                        >
                          <span id={`${groupIdPrefix}-h-${col.id}`}>{col.header}</span>
                          <Icon
                            icon={
                              isSorted
                                ? sort.direction === 'asc'
                                  ? ArrowUp
                                  : ArrowDown
                                : ArrowUpDown
                            }
                            size="xs"
                          />
                        </button>
                      ) : (
                        <span id={`${groupIdPrefix}-h-${col.id}`}>{col.header}</span>
                      )}
                      {isResizable(col) && (
                        <div
                          role="separator"
                          aria-orientation="vertical"
                          tabIndex={0}
                          id={`${groupIdPrefix}-r-${col.id}`}
                          aria-label={t('table.resizeColumn')}
                          aria-labelledby={`${groupIdPrefix}-r-${col.id} ${groupIdPrefix}-h-${col.id}`}
                          aria-valuenow={clampWidth(
                            col,
                            widthOf(col) ?? measured[col.id] ?? col.minWidth ?? MIN_COLUMN_WIDTH,
                          )}
                          aria-valuemin={col.minWidth ?? MIN_COLUMN_WIDTH}
                          aria-valuemax={col.maxWidth ?? MAX_COLUMN_WIDTH}
                          className="sl-table__resizer"
                          onPointerDown={(e) => onResizePointerDown(col, e)}
                          onPointerMove={(e) => onResizePointerMove(col, e)}
                          onPointerUp={(e) => onResizePointerUp(col, e)}
                          onPointerCancel={() => {
                            dragRef.current = null;
                          }}
                          onKeyDown={(e) => onResizeKeyDown(col, e)}
                          onDoubleClick={() => resetWidth(col)}
                          onClick={(e) => e.stopPropagation()}
                        />
                      )}
                    </th>
                  );
                })}
                {rowActions && (
                  <th scope="col">
                    <span className="sl-visually-hidden">{t('action.more')}</span>
                  </th>
                )}
              </tr>
            </thead>
            {(loading || !groups) && (
              <tbody>
                {loading
                  ? Array.from({ length: skeletonRows }, (_, rowIdx) => (
                      <tr key={`sk-${rowIdx}`}>
                        {selectable && (
                          <td>
                            <Skeleton variant="rect" width="1.25rem" height="1.25rem" />
                          </td>
                        )}
                        {columns.map((col) => (
                          <td key={col.id}>
                            <Skeleton width="75%" height="1rem" />
                          </td>
                        ))}
                        {rowActions && (
                          <td>
                            <Skeleton variant="circle" width="1.5rem" height="1.5rem" />
                          </td>
                        )}
                      </tr>
                    ))
                  : rows.map(renderRow)}
              </tbody>
            )}
            {!loading &&
              groups?.map((group) => (
                <tbody key={group.id} className="sl-table__group">
                  <tr className="sl-table__group-header">
                    <th scope="rowgroup" colSpan={columnCount} className="sl-table__group-cell">
                      <span className="sl-table-group-header">
                        <span>{group.label}</span>
                        {group.summary !== undefined && (
                          <span className="sl-table-group-header__summary sl-tabular">
                            {group.summary}
                          </span>
                        )}
                      </span>
                    </th>
                  </tr>
                  {group.rows.map(renderRow)}
                </tbody>
              ))}
          </table>
        </div>
      )}
    </div>
  );
}

Table.displayName = 'Table';
