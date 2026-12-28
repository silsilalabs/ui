import { forwardRef, type HTMLAttributes } from 'react';
import { ChevronRight } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { Link } from './Link.js';

export interface BreadcrumbItem {
  readonly label: string;
  readonly href?: string;
  readonly onClick?: () => void;
}

export interface BreadcrumbsProps extends HTMLAttributes<HTMLElement> {
  /** Path from the top level to the current page. The last item is the current page. */
  readonly items: readonly BreadcrumbItem[];
}

export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(
  { items, 'aria-label': ariaLabel, ...rest },
  ref,
) {
  const { t } = useMessages();

  return (
    <nav ref={ref} aria-label={ariaLabel ?? t('nav.breadcrumb')} {...rest}>
      <ol className="sl-breadcrumbs__list">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="sl-breadcrumbs__item">
              {idx > 0 && <Icon icon={ChevronRight} size="xs" tone="muted" flipInRtl />}
              {isLast ? (
                <span aria-current="page" className="sl-breadcrumbs__current">
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href ?? '#'}
                  tone="muted"
                  onClick={
                    item.onClick
                      ? (e) => {
                          if (!item.href) e.preventDefault();
                          item.onClick?.();
                        }
                      : undefined
                  }
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});

Breadcrumbs.displayName = 'Breadcrumbs';
