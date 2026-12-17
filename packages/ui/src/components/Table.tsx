import { useEffect, useState, type ReactNode } from 'react';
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
}

export interface TableProps<T> {
  readonly columns: readonly TableColumn<T>[];
  readonly rows: readonly T[];
  readonly getRowId: (row: T) => string;
  readonly ariaLabel: string;
  readonly stickyHeader?: boolean;
  readonly sort?: TableSortState | null;
  readonly onSortChange?: (next: TableSortState) => void;
  readonly selectable?: boolean;
  readonly selectedIds?: readonly string[];
  readonly onSelectionChange?: (ids: string[]) => void;
  /** Actions shown inside the bulk-selection bar when 1+ rows are selected. */
  readonly bulkActions?: ReactNode;
  /** Row-level trailing actions (e.g. ActionMenu). */
  readonly rowActions?: (row: T) => ReactNode;
  readonly loading?: boolean;
  readonly skeletonRows?: number;
  readonly emptyState?: ReactNode;
  readonly onRowClick?: (row: T) => void;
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

export function Table<T>({
  columns,
  rows,
  getRowId,
  ariaLabel,
  stickyHeader = true,
  sort = null,
  onSortChange,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  bulkActions,
  rowActions,
  loading = false,
  skeletonRows = 5,
  emptyState,
  onRowClick,
  layout = 'responsive',
  className,
}: TableProps<T>) {
  const { t } = useMessages();
  const isPhone = useIsPhone();
  const showCards = layout === 'cards' || (layout === 'responsive' && isPhone);

  const selectedSet = new Set(selectedIds);
  const allRowIds = rows.map(getRowId);
  const selectedCount = allRowIds.filter((id) => selectedSet.has(id)).length;
  const allSelected = rows.length > 0 && selectedCount === rows.length;
  const someSelected = selectedCount > 0 && !allSelected;

  function toggleAll(checked: boolean) {
    if (!onSelectionChange) return;
    onSelectionChange(checked ? [...allRowIds] : []);
  }

  function toggleRow(id: string, checked: boolean) {
    if (!onSelectionChange) return;
    const next = new Set(selectedIds);
    if (checked) next.add(id);
    else next.delete(id);
    onSelectionChange(Array.from(next));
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
      <div className={cx('sl-table-wrap', className)}>
        {emptyState ?? <EmptyState variant="no-results" />}
      </div>
    );
  }

  const primaryCol = columns.find((c) => c.primary) ?? columns[0];
  const detailCols = columns.filter((c) => c !== primaryCol && !c.hideOnPhone);

  return (
    <div className={cx('sl-table-wrap', className)}>
      {selectable && selectedCount > 0 && (
        <div className="sl-table-bulk" role="region" aria-live="polite">
          <Text as="span" variant="label" weight="semibold" tone="inherit">
            {t('table.selectedCount', { count: selectedCount })}
          </Text>
          {bulkActions !== undefined && (
            <div className="sl-inline sl-inline--gap-2 sl-inline--align-center">{bulkActions}</div>
          )}
        </div>
      )}

      {showCards ? (
        <div
          className="sl-table-cards"
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sl-space-3)' }}
          role="list"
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
            : rows.map((row) => {
                const id = getRowId(row);
                const selected = selectedSet.has(id);
                return (
                  <div
                    key={id}
                    role="listitem"
                    className={cx('sl-table-card', selected && 'sl-table-card--selected')}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                  >
                    <div className="sl-inline sl-inline--justify-between sl-inline--align-center sl-inline--gap-2">
                      <div className="sl-inline sl-inline--align-center sl-inline--gap-2">
                        {selectable && (
                          <div onClick={(e) => e.stopPropagation()}>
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
                      {rowActions && (
                        <div onClick={(e) => e.stopPropagation()}>{rowActions(row)}</div>
                      )}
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
              })}
        </div>
      ) : (
        <div className="sl-table-scroll">
          <table
            aria-label={ariaLabel}
            className={cx('sl-table', stickyHeader && 'sl-table--sticky')}
          >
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
                      scope="col"
                      aria-sort={ariaSort}
                      className={cx(col.align === 'end' && 'sl-table__cell--end')}
                    >
                      {col.sortable && onSortChange ? (
                        <button
                          type="button"
                          className="sl-table__sort-btn"
                          onClick={() => handleSort(col.id)}
                        >
                          <span>{col.header}</span>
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
                        col.header
                      )}
                    </th>
                  );
                })}
                {rowActions && <th scope="col" aria-label={t('action.more')} />}
              </tr>
            </thead>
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
                : rows.map((row) => {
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
                          <td onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              aria-label={t('table.selectRow')}
                              isSelected={selected}
                              onChange={(checked) => toggleRow(id, checked)}
                            />
                          </td>
                        )}
                        {columns.map((col) => (
                          <td
                            key={col.id}
                            className={cx(col.align === 'end' && 'sl-table__cell--end')}
                          >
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
                  })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

Table.displayName = 'Table';
