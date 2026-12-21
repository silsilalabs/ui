import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useMessages } from '../foundations/MessagesContext.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { cx } from '../lib/variants.js';
import { IconButton } from './IconButton.js';
import { Sheet } from './Sheet.js';

const DOCK_QUERIES = {
  tablet: '(min-width: 640px)',
  desktop: '(min-width: 1024px)',
} as const;

export interface DrawerProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly footer?: ReactNode;
  /** Side it docks on. `end` is the right in English and the left in Arabic. */
  readonly side?: 'start' | 'end';
  /** Screen width from which it docks beside the content instead of covering it. */
  readonly dockFrom?: 'tablet' | 'desktop';
  /** Docked width. Defaults to `22rem`. */
  readonly width?: string;
  readonly children: ReactNode;
}

/**
 * Side panel for details or filters. On wide screens it docks beside the content and
 * leaves the page usable; on narrower ones it opens as a `Sheet` over the page.
 * Place it next to the main content inside a flex row, such as `AppShell`'s body.
 */
export const Drawer = forwardRef<HTMLElement, DrawerProps>(function Drawer(
  {
    open,
    onOpenChange,
    title,
    description,
    footer,
    side = 'end',
    dockFrom = 'desktop',
    width = '22rem',
    className,
    style,
    children,
    id,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const docked = useMediaQuery(DOCK_QUERIES[dockFrom]);
  const titleId = useId();

  if (!docked) {
    return (
      <Sheet
        open={open}
        onOpenChange={onOpenChange}
        title={title}
        {...(description !== undefined ? { description } : {})}
        {...(footer !== undefined ? { footer } : {})}
        {...(id !== undefined ? { id } : {})}
        {...(className !== undefined ? { className } : {})}
      >
        {children}
      </Sheet>
    );
  }

  if (!open) return null;

  return (
    <aside
      {...rest}
      ref={ref}
      id={id}
      aria-labelledby={titleId}
      className={cx('sl-drawer', `sl-drawer--${side}`, className)}
      style={{ inlineSize: width, ...style }}
    >
      <div className="sl-drawer__header">
        <div className="sl-drawer__titles">
          <h2 id={titleId} className="sl-heading sl-heading--section">
            {title}
          </h2>
          {description !== undefined && <p className="sl-drawer__description">{description}</p>}
        </div>
        <IconButton
          icon={X}
          label={t('action.close')}
          variant="ghost"
          onClick={() => onOpenChange(false)}
        />
      </div>
      <div className="sl-drawer__body">{children}</div>
      {footer !== undefined && <div className="sl-drawer__footer">{footer}</div>}
    </aside>
  );
});

Drawer.displayName = 'Drawer';
