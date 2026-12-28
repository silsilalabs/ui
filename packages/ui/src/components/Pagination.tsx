import { forwardRef, type HTMLAttributes } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMessages } from '../foundations/MessagesContext.js';
import { Text } from '../foundations/Text.js';
import { cx } from '../lib/variants.js';
import { Button } from './Button.js';

export interface PaginationProps extends HTMLAttributes<HTMLElement> {
  /** Current page, from 1. */
  readonly page: number;
  /** Number of pages. Values below 1 count as 1. */
  readonly totalPages: number;
  /** Called with the page to show when a number or Previous/Next is pressed. */
  readonly onPageChange: (nextPage: number) => void;
}

function visiblePages(page: number, total: number): number[] {
  const pages: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(total, start + 4);
  const adjustedStart = Math.max(1, end - 4);
  for (let p = adjustedStart; p <= end; p += 1) pages.push(p);
  return pages;
}

export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { page, totalPages, onPageChange, className, ...rest },
  ref,
) {
  const { t } = useMessages();
  const safeTotal = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotal);
  const pageNumbers = visiblePages(safePage, safeTotal);

  return (
    <nav
      ref={ref}
      aria-label={t('pagination.pageOf', { page: safePage, total: safeTotal })}
      className={cx('sl-pagination', className)}
      {...rest}
    >
      <Text variant="label" tone="muted" tabular>
        {t('pagination.pageOf', { page: safePage, total: safeTotal })}
      </Text>
      <div className="sl-pagination__pages">
        <Button
          variant="ghost"
          size="sm"
          leadingIcon={ChevronLeft}
          flipLeadingIconInRtl
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
        >
          {t('pagination.previous')}
        </Button>
        <div className="sl-pagination__pages sl-pagination__numbers">
          {pageNumbers.map((num) => (
            <Button
              key={num}
              variant={num === safePage ? 'primary' : 'ghost'}
              size="sm"
              aria-current={num === safePage ? 'page' : undefined}
              onClick={() => onPageChange(num)}
            >
              {num}
            </Button>
          ))}
        </div>
        <Button
          variant="ghost"
          size="sm"
          trailingIcon={ChevronRight}
          flipTrailingIconInRtl
          disabled={safePage >= safeTotal}
          onClick={() => onPageChange(safePage + 1)}
        >
          {t('pagination.next')}
        </Button>
      </div>
    </nav>
  );
});

Pagination.displayName = 'Pagination';
