import { forwardRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { ArrowUpDown, Check, SlidersHorizontal, type LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { Text } from '../foundations/Text.js';
import { cx } from '../lib/variants.js';
import { ActionMenu, type ActionMenuItem } from './ActionMenu.js';
import { Button } from './Button.js';
import { Chip } from './Chip.js';
import { SearchField } from './SearchField.js';
import { Sheet } from './Sheet.js';

export interface FilterChipProps {
  readonly label: ReactNode;
  readonly selected: boolean;
  readonly onToggle: (selected: boolean) => void;
  readonly icon?: LucideIcon;
  readonly disabled?: boolean;
  readonly className?: string;
}

export const FilterChip = forwardRef<HTMLElement, FilterChipProps>(function FilterChip(
  { label, selected, onToggle, icon, disabled = false, className },
  ref,
) {
  return (
    <Chip
      ref={ref}
      selected={selected}
      disabled={disabled}
      {...(icon !== undefined ? { leadingIcon: icon } : {})}
      onPress={() => onToggle(!selected)}
      className={className}
    >
      {label}
    </Chip>
  );
});

FilterChip.displayName = 'FilterChip';

export interface SortOption<T extends string = string> {
  readonly value: T;
  readonly label: string;
}

export interface SortMenuProps<T extends string = string> {
  readonly options: readonly SortOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly label?: string;
  readonly className?: string;
}

export function SortMenu<T extends string = string>({
  options,
  value,
  onChange,
  label,
  className,
}: SortMenuProps<T>) {
  const { t } = useMessages();
  const title = label ?? t('sort.label');
  const active = options.find((opt) => opt.value === value);

  const items: ActionMenuItem[] = options.map((opt) => ({
    id: opt.value,
    label: opt.label,
    ...(opt.value === value ? { icon: Check } : {}),
    onAction: () => onChange(opt.value),
  }));

  return (
    <ActionMenu
      title={title}
      items={items}
      {...(className !== undefined ? { className } : {})}
      trigger={
        <Button variant="secondary" size="sm" leadingIcon={ArrowUpDown}>
          {active ? `${title}: ${active.label}` : title}
        </Button>
      }
    />
  );
}

SortMenu.displayName = 'SortMenu';

export interface ActiveFilterItem {
  readonly id: string;
  readonly label: string;
  readonly onRemove: () => void;
}

export interface ActiveFiltersProps extends HTMLAttributes<HTMLDivElement> {
  readonly items: readonly ActiveFilterItem[];
  readonly onClearAll?: () => void;
}

export const ActiveFilters = forwardRef<HTMLDivElement, ActiveFiltersProps>(function ActiveFilters(
  { items, onClearAll, className, ...rest },
  ref,
) {
  const { t } = useMessages();
  if (items.length === 0) return null;

  return (
    <div ref={ref} className={cx('sl-active-filters', className)} {...rest}>
      <Text as="span" variant="caption" tone="muted" weight="medium">
        {t('filter.activeCount', { count: items.length })}
      </Text>
      {items.map((item) => (
        <Chip key={item.id} selected removeLabel={item.label} onRemove={item.onRemove}>
          {item.label}
        </Chip>
      ))}
      {onClearAll && (
        <Button variant="text" size="sm" onClick={onClearAll}>
          {t('action.clearAll')}
        </Button>
      )}
    </div>
  );
});

ActiveFilters.displayName = 'ActiveFilters';

export interface FilterBarProps extends HTMLAttributes<HTMLDivElement> {
  readonly searchValue?: string;
  readonly onSearchChange?: (value: string) => void;
  readonly searchPlaceholder?: string;
  /** Quick filter chips shown inline on all viewports. */
  readonly quickFilters?: ReactNode;
  /** Secondary filters rendered inline on desktop and inside a bottom Sheet on phone (<640px). */
  readonly moreFilters?: ReactNode;
  readonly moreFiltersTitle?: string;
  readonly sort?: ReactNode;
  readonly actions?: ReactNode;
  readonly activeFilters?: readonly ActiveFilterItem[];
  readonly onClearAll?: () => void;
}

export const FilterBar = forwardRef<HTMLDivElement, FilterBarProps>(function FilterBar(
  {
    searchValue,
    onSearchChange,
    searchPlaceholder,
    quickFilters,
    moreFilters,
    moreFiltersTitle,
    sort,
    actions,
    activeFilters,
    onClearAll,
    className,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div ref={ref} className={cx('sl-filter-bar', className)} {...rest}>
      <div className="sl-filter-bar__row">
        {onSearchChange !== undefined && (
          <div className="sl-filter-bar__search">
            <SearchField
              value={searchValue ?? ''}
              onChange={onSearchChange}
              {...(searchPlaceholder !== undefined ? { placeholder: searchPlaceholder } : {})}
            />
          </div>
        )}

        {quickFilters !== undefined && (
          <div className="sl-inline sl-inline--gap-2 sl-inline--wrap sl-inline--align-center">
            {quickFilters}
          </div>
        )}

        {moreFilters !== undefined && (
          <>
            <div className="sl-filter-bar__desktop-extra">{moreFilters}</div>
            <div className="sl-filter-bar__mobile-btn">
              <Button
                variant="secondary"
                size="sm"
                leadingIcon={SlidersHorizontal}
                onClick={() => setSheetOpen(true)}
              >
                {moreFiltersTitle ?? t('action.moreFilters')}
              </Button>
            </div>
            <Sheet
              open={sheetOpen}
              onOpenChange={setSheetOpen}
              title={moreFiltersTitle ?? t('action.moreFilters')}
              footer={
                <div className="sl-inline sl-inline--justify-end sl-inline--gap-2">
                  {onClearAll && (
                    <Button
                      variant="text"
                      onClick={() => {
                        onClearAll();
                        setSheetOpen(false);
                      }}
                    >
                      {t('action.clearAll')}
                    </Button>
                  )}
                  <Button variant="primary" onClick={() => setSheetOpen(false)}>
                    {t('action.confirm')}
                  </Button>
                </div>
              }
            >
              <div className="sl-stack sl-stack--gap-4">{moreFilters}</div>
            </Sheet>
          </>
        )}

        {sort}
        {actions}
      </div>

      {activeFilters && activeFilters.length > 0 && (
        <ActiveFilters
          items={activeFilters}
          {...(onClearAll !== undefined ? { onClearAll } : {})}
        />
      )}
    </div>
  );
});

FilterBar.displayName = 'FilterBar';
