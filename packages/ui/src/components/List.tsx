import {
  forwardRef,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type TouchEvent,
} from 'react';
import type { LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { Text } from '../foundations/Text.js';
import { useTheme } from '../foundations/ThemeProvider.js';
import { cx } from '../lib/variants.js';
import { ActionMenu, type ActionMenuItem } from './ActionMenu.js';
import { Button } from './Button.js';

export interface ListProps extends HTMLAttributes<HTMLUListElement> {
  /** Draws a line between rows. Defaults to true. */
  readonly divided?: boolean;
}

export const List = forwardRef<HTMLUListElement, ListProps>(function List(
  { divided = true, className, children, ...rest },
  ref,
) {
  return (
    <ul ref={ref} className={cx('sl-list', divided && 'sl-list--divided', className)} {...rest}>
      {children}
    </ul>
  );
});

List.displayName = 'List';

export interface ListSwipeAction {
  readonly id: string;
  /** Visible text on the swipe button and the menu item. */
  readonly label: string;
  readonly icon?: LucideIcon;
  /** `danger` styles the action as destructive. */
  readonly tone?: 'default' | 'danger';
  readonly onAction: () => void;
}

export interface ListItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'title'> {
  /** Main text of the row. */
  readonly title: ReactNode;
  /** Muted line under the title. */
  readonly subtitle?: ReactNode;
  /** Small muted line under the subtitle, such as a date. */
  readonly meta?: ReactNode;
  /** Shown before the text, such as an avatar or icon. */
  readonly leading?: ReactNode;
  /** Shown at the end of the row, such as an amount. Stays outside the row button. */
  readonly trailing?: ReactNode;
  /** Makes the row's text area a button. */
  readonly onPress?: () => void;
  /** Actions revealed by horizontal touch swipe on phone AND exposed in an accessible ActionMenu. */
  readonly swipeActions?: readonly ListSwipeAction[];
  /** Title of the actions menu, also used in its button's name. Defaults to `title` when it is a string. */
  readonly actionsTitle?: string;
}

export const ListItem = forwardRef<HTMLLIElement, ListItemProps>(function ListItem(
  {
    title,
    subtitle,
    meta,
    leading,
    trailing,
    onPress,
    swipeActions,
    actionsTitle,
    className,
    children,
    ...rest
  },
  ref,
) {
  const { direction } = useTheme();
  const [swiped, setSwiped] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const hasSwipe = Boolean(swipeActions && swipeActions.length > 0);

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    if (!hasSwipe) return;
    const touch = event.touches[0];
    if (touch) touchStartX.current = touch.clientX;
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (!hasSwipe || touchStartX.current === null) return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    const deltaX = touch.clientX - touchStartX.current;
    touchStartX.current = null;
    const revealDelta = direction === 'rtl' ? deltaX : -deltaX;
    if (revealDelta > 44) setSwiped(true);
    else if (revealDelta < -32) setSwiped(false);
  }

  const menuItems: ActionMenuItem[] | undefined = swipeActions?.map((action) => ({
    id: action.id,
    label: action.label,
    ...(action.icon !== undefined ? { icon: action.icon } : {}),
    ...(action.tone !== undefined ? { tone: action.tone } : {}),
    onAction: action.onAction,
  }));

  const shiftPx = swipeActions ? swipeActions.length * 80 : 0;
  const transformValue = swiped
    ? `translateX(${direction === 'rtl' ? shiftPx : -shiftPx}px)`
    : undefined;

  return (
    <li ref={ref} className={cx('sl-list-item', className)} {...rest}>
      {hasSwipe && swipeActions && (
        <div className="sl-list-item__swipe-bar" aria-hidden={!swiped}>
          {swipeActions.map((action) => (
            <Button
              key={action.id}
              variant={action.tone === 'danger' ? 'danger' : 'secondary'}
              size="sm"
              tabIndex={swiped ? 0 : -1}
              onClick={() => {
                setSwiped(false);
                action.onAction();
              }}
              style={{ borderRadius: 0, minInlineSize: '5rem' }}
            >
              {action.icon && <Icon icon={action.icon} size="xs" />}
              <span>{action.label}</span>
            </Button>
          ))}
        </div>
      )}

      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={cx('sl-list-item__row', onPress && 'sl-list-item__row--interactive')}
        style={transformValue ? { transform: transformValue } : undefined}
      >
        {onPress ? (
          <button
            type="button"
            className="sl-list-item__trigger"
            onClick={() => {
              if (swiped) {
                setSwiped(false);
                return;
              }
              onPress();
            }}
          >
            {leading !== undefined && <span className="sl-list-item__leading">{leading}</span>}
            <span className="sl-list-item__main">
              <Text as="span" variant="body" weight="medium">
                {title}
              </Text>
              {subtitle !== undefined && (
                <Text as="span" variant="label" tone="muted">
                  {subtitle}
                </Text>
              )}
              {meta !== undefined && (
                <Text as="span" variant="caption" tone="muted">
                  {meta}
                </Text>
              )}
              {children}
            </span>
          </button>
        ) : (
          <div className="sl-list-item__content">
            {leading !== undefined && <div className="sl-list-item__leading">{leading}</div>}
            <div className="sl-list-item__main">
              <Text as="span" variant="body" weight="medium">
                {title}
              </Text>
              {subtitle !== undefined && (
                <Text as="span" variant="label" tone="muted">
                  {subtitle}
                </Text>
              )}
              {meta !== undefined && (
                <Text as="span" variant="caption" tone="muted">
                  {meta}
                </Text>
              )}
              {children}
            </div>
          </div>
        )}
        {(trailing !== undefined || menuItems !== undefined) && (
          <div className="sl-list-item__trailing">
            {trailing}
            {menuItems !== undefined && (
              <ActionMenu
                items={menuItems}
                {...(actionsTitle !== undefined
                  ? { title: actionsTitle }
                  : typeof title === 'string'
                    ? { title }
                    : {})}
              />
            )}
          </div>
        )}
      </div>
    </li>
  );
});

ListItem.displayName = 'ListItem';
