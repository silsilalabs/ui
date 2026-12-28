import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type UIEvent,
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
  /**
   * Draws only the rows in view (plus `overscan`), so tables with thousands of rows
   * scroll smoothly. The table scrolls inside its own box (`height`), every row is
   * `rowHeight` tall and cell text stays on one line. Screen readers still hear the full
   * row count and each row's position. On phones the cards are added in batches of 50
   * as the reader nears the end instead. Defaults to `false`.
   */
  readonly virtualRows?: boolean;
  /**
   * With `virtualRows`, the height in CSS pixels of every body row and group header row.
   * Defaults to 52 (a 44px touch target plus breathing room). Content taller than this
   * makes the scroll position drift, so keep cells to one line.
   */
  readonly rowHeight?: number;
  /** With `virtualRows`, the height of the scrolling box. Defaults to `32rem`. */
  readonly height?: CSSProperties['blockSize'];
  /**
   * With `virtualRows`, how many rows to draw above and below the visible ones, so fast
   * scrolling doesn't flash empty space. Defaults to 8.
   */
  readonly overscan?: number;
  readonly className?: string;
}

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const DEFAULT_ROW_HEIGHT = 52;
const DEFAULT_VIRTUAL_HEIGHT = '32rem';
const DEFAULT_OVERSCAN = 8;
/** Rows drawn before the scroll box is measured, when its height can't be read. */
const FALLBACK_ROW_COUNT = 20;
const CARD_BATCH = 50;
const CARD_ROOT_MARGIN = '400px';
const ROOT_FONT_SIZE = 16;

/** Rows that fit in `height` before anything is measured (server render, tests). */
function firstScreenful(height: CSSProperties['blockSize'], rowHeight: number): number {
  let px: number | null = null;
  if (typeof height === 'number') px = height;
  else if (typeof height === 'string') {
    const match = /^\s*(\d+(?:\.\d+)?)(px|rem)\s*$/.exec(height);
    if (match) px = Number(match[1]) * (match[2] === 'rem' ? ROOT_FONT_SIZE : 1);
  }
  return px !== null && px > 0 ? Math.ceil(px / rowHeight) : FALLBACK_ROW_COUNT;
}

/** One line of a virtual table: a group header row or a data row. */
type VirtualItem<T> =
  | { readonly kind: 'group'; readonly group: TableGroup<T>; readonly end: number }
  | { readonly kind: 'row'; readonly row: T; readonly header: number };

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
  virtualRows = false,
  rowHeight = DEFAULT_ROW_HEIGHT,
  height = DEFAULT_VIRTUAL_HEIGHT,
  overscan = DEFAULT_OVERSCAN,
  className,
}: TableProps<T>) {
  const { t } = useMessages();
  const isPhone = useIsPhone();
  const showCards = layout === 'cards' || (layout === 'responsive' && isPhone);
  const groupIdPrefix = useId();
  const rows: readonly T[] = useMemo(
    () => (groups ? groups.flatMap((g) => g.rows) : flatRows),
    [groups, flatRows],
  );

  // Virtual rows (desktop table): only the rows in view are drawn. Grouped tables are
  // flattened into header + row items so the spacer maths stays exact.
  const virtualTable = virtualRows && !showCards;
  // The skeleton isn't windowed: it keeps the virtual box and row height only.
  const windowed = virtualTable && !loading;
  const groupItems = useMemo<VirtualItem<T>[] | null>(() => {
    if (!virtualRows || !groups) return null;
    const items: VirtualItem<T>[] = [];
    for (const group of groups) {
      const header = items.length;
      items.push({ kind: 'group', group, end: header + 1 + group.rows.length });
      for (const row of group.rows) items.push({ kind: 'row', row, header });
    }
    return items;
  }, [virtualRows, groups]);
  const itemCount = groupItems ? groupItems.length : rows.length;
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const theadRef = useRef<HTMLTableSectionElement | null>(null);
  // Index of the first row at the top of the scroll box (header rows count as rows).
  const [startItem, setStartItem] = useState(0);
  const [viewport, setViewport] = useState(0);
  const [headOffset, setHeadOffset] = useState(0);
  const hasRows = rows.length > 0;

  const startAt = (scrollTop: number, head: number) =>
    Math.floor(Math.max(0, scrollTop - head) / rowHeight);

  useIsomorphicLayoutEffect(() => {
    if (!virtualTable) return;
    const box = scrollRef.current;
    if (!box) return;
    const measure = () => {
      const head = theadRef.current?.offsetHeight ?? 0;
      setViewport(box.clientHeight);
      setHeadOffset(head);
      setStartItem(startAt(box.scrollTop, head));
    };
    measure();
    if (typeof ResizeObserver !== 'function') return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [virtualTable, hasRows, rowHeight]);

  function windowAt(start: number) {
    // Without a measured box (server rendering, tests), draw a first screenful.
    const visible =
      (viewport > 0 ? Math.ceil(viewport / rowHeight) : firstScreenful(height, rowHeight)) + 1;
    return {
      first: Math.min(itemCount, Math.max(0, start - overscan)),
      last: Math.min(itemCount, start + visible + overscan),
    };
  }

  /** Whether the item at `index` is drawn for the window `[first, last)`. */
  function isDrawn(index: number, { first, last }: { first: number; last: number }) {
    if (index >= first && index < last) return true;
    // A group header stays drawn while any of its rows are, so the rowgroup keeps its th.
    const item = groupItems?.[index];
    return item?.kind === 'group' && index < last && item.end > first;
  }

  function onVirtualScroll(event: UIEvent<HTMLDivElement>) {
    const box = event.currentTarget;
    const nextStart = startAt(box.scrollTop, headOffset);
    // Before a focused row scrolls out of the window and unmounts, park focus on the
    // scroll box so it never falls back to <body>.
    const active = typeof document === 'undefined' ? null : document.activeElement;
    if (active && active !== box && box.contains(active)) {
      const rowIndex = Number(active.closest('tr[aria-rowindex]')?.getAttribute('aria-rowindex'));
      if (rowIndex >= 2 && !isDrawn(rowIndex - 2, windowAt(nextStart))) {
        box.focus({ preventScroll: true });
      }
    }
    setStartItem(nextStart);
  }

  // Phone cards with virtualRows: cards vary in height, so add them in batches as the
  // reader nears the end instead of windowing.
  const cardBatching = virtualRows && showCards && !loading;
  const [cardLimit, setCardLimit] = useState(CARD_BATCH);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const moreCards = cardBatching && cardLimit < rows.length;
  useEffect(() => {
    if (!moreCards) return;
    if (typeof IntersectionObserver !== 'function') {
      setCardLimit(Number.POSITIVE_INFINITY);
      return;
    }
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setCardLimit((limit) => limit + CARD_BATCH);
        }
      },
      { rootMargin: CARD_ROOT_MARGIN },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [moreCards, cardLimit]);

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
  const allRowIds = useMemo(() => rows.map(getRowId), [rows, getRowId]);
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
    const known = new Set(allRowIds);
    onSelectionChange(
      allRowIds
        .filter((rowId) => next.has(rowId))
        .concat(Array.from(next).filter((rowId) => !known.has(rowId))),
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

  /** Row style: fixed height in virtual mode, pointer cursor when rows are clickable. */
  const virtualRowStyle: CSSProperties = { blockSize: rowHeight };
  const rowStyle: CSSProperties | undefined = virtualTable
    ? { ...virtualRowStyle, ...(onRowClick ? { cursor: 'pointer' } : {}) }
    : onRowClick
      ? { cursor: 'pointer' }
      : undefined;

  /** `rowIndex` is the 1-based aria-rowindex, given only in virtual mode. */
  function renderRow(row: T, rowIndex?: number) {
    const id = getRowId(row);
    const selected = selectedSet.has(id);
    return (
      <tr
        key={id}
        className={cx(selected && 'sl-table__row--selected')}
        onClick={onRowClick ? () => onRowClick(row) : undefined}
        style={rowStyle}
        aria-rowindex={rowIndex}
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

  function renderGroupHeader(group: TableGroup<T>, rowIndex?: number) {
    return (
      <tr
        className="sl-table__group-header"
        aria-rowindex={rowIndex}
        style={virtualTable ? virtualRowStyle : undefined}
      >
        <th scope="rowgroup" colSpan={columnCount} className="sl-table__group-cell">
          <span className="sl-table-group-header">
            <span>{group.label}</span>
            {group.summary !== undefined && (
              <span className="sl-table-group-header__summary sl-tabular">{group.summary}</span>
            )}
          </span>
        </th>
      </tr>
    );
  }

  /** An aria-hidden row that stands in for `count` rows that aren't drawn. */
  function renderSpacer(key: string, count: number) {
    if (count <= 0) return null;
    const size: CSSProperties = { blockSize: count * rowHeight };
    return (
      <tr key={key} aria-hidden="true" className="sl-table__spacer" style={size}>
        <td colSpan={columnCount} style={size} />
      </tr>
    );
  }

  function renderVirtualBodies() {
    const { first, last } = windowAt(startItem);
    if (!groupItems) {
      return (
        <tbody>
          {renderSpacer(`${groupIdPrefix}-spacer-top`, first)}
          {rows.slice(first, last).map((row, offset) => renderRow(row, first + offset + 2))}
          {renderSpacer(`${groupIdPrefix}-spacer-bottom`, itemCount - last)}
        </tbody>
      );
    }
    // Start at the header of the group the window opens in, so every drawn row sits
    // in its rowgroup under its <th scope="rowgroup">.
    const firstItem = groupItems[first];
    const top = firstItem?.kind === 'row' ? firstItem.header : first;
    const bodies: ReactNode[] = [];
    for (let header = top; header < last;) {
      const item = groupItems[header];
      if (item?.kind !== 'group') break;
      const from = Math.max(header + 1, first);
      const to = Math.min(item.end, last);
      const rowsInGroup: ReactNode[] = [];
      for (let index = from; index < to; index += 1) {
        const rowItem = groupItems[index];
        if (rowItem?.kind === 'row') rowsInGroup.push(renderRow(rowItem.row, index + 2));
      }
      bodies.push(
        <tbody key={item.group.id} className="sl-table__group">
          {renderGroupHeader(item.group, header + 2)}
          {renderSpacer(`${groupIdPrefix}-gap`, from - header - 1)}
          {rowsInGroup}
        </tbody>,
      );
      header = item.end;
    }
    const spacerBody = (key: string, count: number) =>
      count > 0 ? (
        <tbody key={key} aria-hidden="true" className="sl-table__spacer-group">
          {renderSpacer(key, count)}
        </tbody>
      ) : null;
    return (
      <>
        {spacerBody(`${groupIdPrefix}-spacer-top`, top)}
        {bodies}
        {spacerBody(`${groupIdPrefix}-spacer-bottom`, itemCount - last)}
      </>
    );
  }

  // Phone cards with virtualRows: only the first `cardLimit` rows, counted across groups.
  let cardsLeft = cardBatching ? cardLimit : Number.POSITIVE_INFINITY;
  const takeCards = (groupRows: readonly T[]) => {
    const shown = cardsLeft >= groupRows.length ? groupRows : groupRows.slice(0, cardsLeft);
    cardsLeft -= shown.length;
    return shown;
  };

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
                  if (cardsLeft <= 0) return null;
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
                        {takeCards(group.rows).map(renderCard)}
                      </div>
                    </div>
                  );
                })
              : takeCards(rows).map(renderCard)}
        </div>
      ) : (
        <div
          ref={scrollRef}
          className={cx('sl-table-scroll', virtualTable && 'sl-table-scroll--virtual')}
          {...(virtualTable
            ? {
                role: 'region',
                'aria-label': ariaLabel,
                tabIndex: 0,
                style: { blockSize: height },
                onScroll: onVirtualScroll,
              }
            : {})}
        >
          <table
            aria-label={ariaLabel}
            aria-rowcount={windowed ? itemCount + 1 : undefined}
            className={cx(
              'sl-table',
              stickyHeader && 'sl-table--sticky',
              anyResizable && 'sl-table--resizable',
              virtualTable && 'sl-table--virtual',
            )}
          >
            {(anyResizable || virtualTable) && (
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
            <thead ref={theadRef}>
              <tr aria-rowindex={windowed ? 1 : undefined}>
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
            {windowed && renderVirtualBodies()}
            {(loading || !groups) && !windowed && (
              <tbody>
                {loading
                  ? Array.from({ length: skeletonRows }, (_, rowIdx) => (
                      <tr key={`sk-${rowIdx}`} style={virtualTable ? virtualRowStyle : undefined}>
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
                  : rows.map((row) => renderRow(row))}
              </tbody>
            )}
            {!loading &&
              !virtualTable &&
              groups?.map((group) => (
                <tbody key={group.id} className="sl-table__group">
                  {renderGroupHeader(group)}
                  {group.rows.map((row) => renderRow(row))}
                </tbody>
              ))}
          </table>
        </div>
      )}
      {moreCards && (
        <div ref={sentinelRef} className="sl-table-cards__sentinel" aria-hidden="true" />
      )}
    </div>
  );
}

Table.displayName = 'Table';
