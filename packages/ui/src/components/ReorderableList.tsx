import { forwardRef, type ReactNode } from 'react';
import { GripVertical } from 'lucide-react';
import {
  Button as AriaButton,
  GridList as AriaGridList,
  GridListItem as AriaGridListItem,
  useDragAndDrop,
  type Key,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';

export interface ReorderableListProps<T> {
  /** Accessible name, such as "Budget categories". */
  readonly 'aria-label': string;
  /** Rows in their current order. */
  readonly items: readonly T[];
  /** Stable, unique key for each item. */
  readonly getKey: (item: T) => string;
  /** Text read for an item while dragging and announced after a move. */
  readonly getTextValue: (item: T) => string;
  /** Draws one row's content, shown after the drag handle. */
  readonly renderItem: (item: T) => ReactNode;
  /** Called with the items in their new order. */
  readonly onReorder: (items: T[]) => void;
  /** Turns off dragging and keyboard moves. */
  readonly disabled?: boolean;
  readonly className?: string;
}

/** Moves the dragged keys before or after the target, keeping their own order. */
export function moveKeys<T>(
  items: readonly T[],
  getKey: (item: T) => string,
  moving: ReadonlySet<Key>,
  target: Key,
  position: 'before' | 'after' | 'on',
): T[] {
  const moved = items.filter((item) => moving.has(getKey(item)));
  const rest = items.filter((item) => !moving.has(getKey(item)));
  const targetIndex = rest.findIndex((item) => getKey(item) === String(target));
  if (targetIndex === -1) return [...items];
  const insertAt = position === 'before' ? targetIndex : targetIndex + 1;
  return [...rest.slice(0, insertAt), ...moved, ...rest.slice(insertAt)];
}

/**
 * List whose rows people put in order by dragging the handle, or from the keyboard:
 * focus the handle, press Enter, move with the arrow keys and press Enter to drop.
 * Screen readers announce each step.
 */
function ReorderableListInner<T>(
  {
    'aria-label': ariaLabel,
    items,
    getKey,
    getTextValue,
    renderItem,
    onReorder,
    disabled = false,
    className,
  }: ReorderableListProps<T>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const { t } = useMessages();
  const { dragAndDropHooks } = useDragAndDrop({
    isDisabled: disabled,
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder(event) {
      onReorder(moveKeys(items, getKey, event.keys, event.target.key, event.target.dropPosition));
    },
  });

  return (
    <AriaGridList
      ref={ref}
      aria-label={ariaLabel}
      items={items.map((item) => ({ id: getKey(item), item }))}
      dragAndDropHooks={dragAndDropHooks}
      className={cx('sl-reorderable-list', className)}
    >
      {({ id, item }) => (
        <AriaGridListItem
          id={id}
          textValue={getTextValue(item)}
          className="sl-reorderable-list__item"
        >
          <AriaButton
            slot="drag"
            aria-label={t('action.reorder')}
            className="sl-reorderable-list__handle"
          >
            <Icon icon={GripVertical} size="sm" />
          </AriaButton>
          <div className="sl-reorderable-list__content">{renderItem(item)}</div>
        </AriaGridListItem>
      )}
    </AriaGridList>
  );
}

export const ReorderableList = forwardRef(ReorderableListInner) as (<T>(
  props: ReorderableListProps<T> & { ref?: React.Ref<HTMLDivElement> },
) => ReturnType<typeof ReorderableListInner>) & { displayName?: string };

ReorderableList.displayName = 'ReorderableList';
