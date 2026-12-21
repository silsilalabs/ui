import {
  Fragment,
  useEffect,
  useState,
  type DOMAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { MoreVertical, type LucideIcon } from 'lucide-react';
import {
  Button as AriaButton,
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuTrigger as AriaMenuTrigger,
  Pressable,
  Separator as AriaSeparator,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { Sheet } from './Sheet.js';
import { TopLayerPopover } from '../lib/TopLayerPopover.js';

export interface ActionMenuItem {
  readonly id: string;
  readonly label: string;
  readonly icon?: LucideIcon;
  readonly tone?: 'default' | 'danger';
  readonly disabled?: boolean;
  readonly shortcut?: string;
  readonly separatorBefore?: boolean;
  readonly onAction: () => void;
}

export interface ActionMenuProps {
  /** Item or context title shown at top of the menu / phone sheet. */
  readonly title?: string;
  readonly items: readonly ActionMenuItem[];
  readonly trigger?: ReactNode;
  readonly triggerLabel?: string;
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

export function ActionMenu({ title, items, trigger, triggerLabel, className }: ActionMenuProps) {
  const { t } = useMessages();
  const isPhone = useIsPhone();
  const [sheetOpen, setSheetOpen] = useState(false);
  const label = triggerLabel ?? (title ? `${t('action.more')}: ${title}` : t('action.more'));

  if (isPhone) {
    return (
      <>
        {trigger ? (
          <span onClick={() => setSheetOpen(true)}>{trigger}</span>
        ) : (
          <button
            type="button"
            className="sl-button sl-button--ghost sl-button--icon-only"
            aria-label={label}
            aria-haspopup="dialog"
            aria-expanded={sheetOpen}
            onClick={() => setSheetOpen(true)}
          >
            <Icon icon={MoreVertical} size="sm" />
          </button>
        )}
        <Sheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          title={title ?? t('action.more')}
          size="sm"
        >
          <div className="sl-menu" role="menu">
            {items.map((item) => (
              <Fragment key={item.id}>
                {item.separatorBefore && <div className="sl-menu__separator" role="separator" />}
                <button
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  className={cx('sl-menu__item', item.tone === 'danger' && 'sl-menu__item--danger')}
                  onClick={() => {
                    setSheetOpen(false);
                    item.onAction();
                  }}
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
      </>
    );
  }

  return (
    <AriaMenuTrigger>
      {trigger ? (
        <Pressable>{trigger as ReactElement<DOMAttributes<Element>, string>}</Pressable>
      ) : (
        <AriaButton aria-label={label} className="sl-button sl-button--ghost sl-button--icon-only">
          <Icon icon={MoreVertical} size="sm" />
        </AriaButton>
      )}
      <TopLayerPopover
        placement="bottom end"
        offset={6}
        className={cx('sl-menu-popover', className)}
      >
        {title && <div className="sl-menu__title">{title}</div>}
        <AriaMenu
          aria-label={label}
          className="sl-menu"
          onAction={(key) => {
            const found = items.find((item) => item.id === String(key));
            found?.onAction();
          }}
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
    </AriaMenuTrigger>
  );
}

ActionMenu.displayName = 'ActionMenu';
