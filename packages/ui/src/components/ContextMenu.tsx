import {
  forwardRef,
  Fragment,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import {
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  Separator as AriaSeparator,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { useTheme } from '../foundations/ThemeProvider.js';
import { cx } from '../lib/variants.js';
import { useIsPhone } from '../lib/useIsPhone.js';
import { TopLayerPopover } from '../lib/TopLayerPopover.js';
import type { ActionMenuItem } from './ActionMenu.js';
import { Sheet } from './Sheet.js';

export type ContextMenuItem = ActionMenuItem;

export interface ContextMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Actions shown in the menu. Offer the same actions somewhere visible too (e.g. ActionMenu). */
  readonly items: readonly ContextMenuItem[];
  /** Accessible name of the menu, and the title of the phone sheet. */
  readonly label?: string;
  /** Long-press time for touch, in milliseconds. */
  readonly longPressDelay?: number;
  /** Stops the menu from opening. */
  readonly disabled?: boolean;
  /** Called when the menu opens or closes. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Class for the menu popover on wider screens. */
  readonly menuClassName?: string;
  /** The area that responds to right-click, long-press, Shift+F10 and the Menu key. */
  readonly children: ReactNode;
}

interface Point {
  readonly x: number;
  readonly y: number;
}

const MOVE_TOLERANCE = 10;

/**
 * Right-click (desktop), long-press (touch) or Shift+F10 / Menu key (keyboard) menu for an area.
 * On phone (<640px) the actions open in a bottom sheet, like ActionMenu.
 */
export const ContextMenu = forwardRef<HTMLDivElement, ContextMenuProps>(function ContextMenu(
  {
    items,
    label,
    longPressDelay = 500,
    disabled = false,
    onOpenChange,
    menuClassName,
    className,
    children,
    onContextMenu,
    onKeyDown,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const { direction } = useTheme();
  const isPhone = useIsPhone();
  const [point, setPoint] = useState<Point | null>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const pressRef = useRef<{ timer: ReturnType<typeof setTimeout>; start: Point } | null>(null);
  const openedByPressRef = useRef(false);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const menuLabel = label ?? t('action.more');

  useImperativeHandle(ref, () => areaRef.current as HTMLDivElement);

  const setOpenAt = useCallback(
    (next: Point | null) => {
      setPoint(next);
      onOpenChange?.(next !== null);
    },
    [onOpenChange],
  );

  const openAt = (next: Point) => {
    if (disabled || items.length === 0) return;
    const active = areaRef.current?.ownerDocument.activeElement;
    restoreFocusRef.current = active instanceof HTMLElement ? active : null;
    setOpenAt(next);
  };

  const close = () => {
    setOpenAt(null);
    const target = restoreFocusRef.current;
    if (target && target.isConnected) target.focus();
  };

  const cancelPress = () => {
    if (pressRef.current) clearTimeout(pressRef.current.timer);
    pressRef.current = null;
  };

  useEffect(() => cancelPress, []);

  const handleContextMenu = (event: ReactMouseEvent<HTMLDivElement>) => {
    onContextMenu?.(event);
    if (event.defaultPrevented || disabled) return;
    event.preventDefault();
    cancelPress();
    if (openedByPressRef.current) {
      // Android fires contextmenu after our own long-press already opened the menu.
      openedByPressRef.current = false;
      return;
    }
    openAt({ x: event.clientX, y: event.clientY });
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;
    if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
      event.preventDefault();
      const target = event.target as HTMLElement;
      const rect = target.getBoundingClientRect();
      // Anchor at the element's start corner, so the menu lines up with its leading edge.
      openAt({ x: direction === 'rtl' ? rect.right : rect.left, y: rect.bottom });
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event);
    openedByPressRef.current = false;
    if (event.pointerType !== 'touch' || disabled) return;
    const start = { x: event.clientX, y: event.clientY };
    cancelPress();
    pressRef.current = {
      start,
      timer: setTimeout(() => {
        pressRef.current = null;
        openedByPressRef.current = true;
        openAt(start);
      }, longPressDelay),
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    const press = pressRef.current;
    if (!press) return;
    if (
      Math.abs(event.clientX - press.start.x) > MOVE_TOLERANCE ||
      Math.abs(event.clientY - press.start.y) > MOVE_TOLERANCE
    ) {
      cancelPress();
    }
  };

  const runItem = (item: ContextMenuItem) => {
    close();
    item.onAction();
  };

  const open = point !== null;

  return (
    <div
      ref={areaRef}
      className={cx('sl-context-menu-area', className)}
      onContextMenu={handleContextMenu}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        cancelPress();
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        cancelPress();
      }}
      {...rest}
    >
      {children}
      <span
        ref={anchorRef}
        className="sl-context-menu__anchor"
        aria-hidden="true"
        style={point ? { left: point.x, top: point.y } : undefined}
      />
      {isPhone ? (
        <Sheet
          open={open}
          onOpenChange={(next) => {
            if (!next) close();
          }}
          title={menuLabel}
          size="sm"
        >
          <div className="sl-menu" role="menu" aria-label={menuLabel}>
            {items.map((item) => (
              <Fragment key={item.id}>
                {item.separatorBefore && <div className="sl-menu__separator" role="separator" />}
                <button
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  className={cx('sl-menu__item', item.tone === 'danger' && 'sl-menu__item--danger')}
                  onClick={() => runItem(item)}
                >
                  <span className="sl-menu__item-main">
                    {item.icon && <Icon icon={item.icon} size="sm" />}
                    <span>{item.label}</span>
                  </span>
                </button>
              </Fragment>
            ))}
          </div>
        </Sheet>
      ) : (
        <TopLayerPopover
          triggerRef={anchorRef}
          isOpen={open}
          onOpenChange={(next) => {
            if (!next) close();
          }}
          placement="bottom start"
          offset={2}
          className={cx('sl-menu-popover', menuClassName)}
        >
          <AriaMenu
            aria-label={menuLabel}
            autoFocus="first"
            className="sl-menu"
            onAction={(key) => {
              const found = items.find((item) => item.id === String(key));
              if (found) runItem(found);
            }}
            onClose={close}
          >
            {items.map((item) => (
              <Fragment key={item.id}>
                {item.separatorBefore && <AriaSeparator className="sl-menu__separator" />}
                <AriaMenuItem
                  id={item.id}
                  isDisabled={item.disabled ?? false}
                  textValue={item.label}
                  className={cx('sl-menu__item', item.tone === 'danger' && 'sl-menu__item--danger')}
                >
                  <span className="sl-menu__item-main">
                    {item.icon && <Icon icon={item.icon} size="sm" />}
                    <span>{item.label}</span>
                  </span>
                  {item.shortcut && <span className="sl-menu__shortcut">{item.shortcut}</span>}
                </AriaMenuItem>
              </Fragment>
            ))}
          </AriaMenu>
        </TopLayerPopover>
      )}
    </div>
  );
});

ContextMenu.displayName = 'ContextMenu';
