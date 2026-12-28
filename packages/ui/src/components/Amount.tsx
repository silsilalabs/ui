import { forwardRef, type HTMLAttributes } from 'react';
import { useTheme } from '../foundations/ThemeProvider.js';
import { cx, variants } from '../lib/variants.js';

export type AmountTone = 'neutral' | 'income' | 'expense';

export interface AmountProps extends HTMLAttributes<HTMLSpanElement> {
  /** Amount in minor units (e.g. fils/cents) when `minorUnits` is true (default), or major units otherwise. */
  readonly value: number;
  /** ISO 4217 currency code. Defaults to `AED`. */
  readonly currency?: string;
  /** Number of decimal places for minor units (default 2). */
  readonly decimals?: number;
  /** Treat `value` as minor units (default true, e.g. 1250 -> 12.50). */
  readonly minorUnits?: boolean;
  /** Sets the colour and sign: `income` adds `+`, `expense` adds `−`. Defaults to `neutral`. */
  readonly tone?: AmountTone;
  /** Text size. Defaults to `md`. */
  readonly size?: 'sm' | 'md' | 'lg';
  /** Show explicit `+` / `-` sign (defaults to true for income/expense, false for neutral). */
  readonly showSign?: boolean;
  /** Prefix with `~` for estimated totals (e.g. converted multi-currency amounts). */
  readonly estimated?: boolean;
  /** How the currency is written, as in `Intl.NumberFormat`. Defaults to `code`. */
  readonly currencyDisplay?: 'code' | 'symbol' | 'narrowSymbol';
}

const amountClasses = variants({
  base: 'sl-amount sl-tabular',
  variants: {
    tone: {
      neutral: 'sl-amount--neutral',
      income: 'sl-amount--income',
      expense: 'sl-amount--expense',
    },
    size: {
      sm: 'sl-amount--sm',
      md: 'sl-amount--md',
      lg: 'sl-amount--lg',
    },
  },
  defaultVariants: {
    tone: 'neutral',
    size: 'md',
  },
});

export function formatAmount(
  value: number,
  options: {
    locale: string;
    currency?: string;
    decimals?: number;
    minorUnits?: boolean;
    tone?: AmountTone;
    showSign?: boolean;
    estimated?: boolean;
    currencyDisplay?: 'code' | 'symbol' | 'narrowSymbol';
  },
): string {
  const {
    locale,
    currency = 'AED',
    decimals = 2,
    minorUnits = true,
    tone = 'neutral',
    showSign,
    estimated = false,
    currencyDisplay = 'code',
  } = options;

  const divisor = minorUnits ? 10 ** decimals : 1;
  const rawMajor = value / divisor;
  const absMajor = Math.abs(rawMajor);

  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-AE' : 'en-AE', {
    style: 'currency',
    currency,
    currencyDisplay,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(absMajor);

  const shouldSign = showSign ?? tone !== 'neutral';
  let sign = '';
  if (rawMajor < 0 || (tone === 'expense' && rawMajor > 0 && shouldSign)) {
    sign = '−';
  } else if (shouldSign && (tone === 'income' || rawMajor > 0)) {
    sign = '+';
  }

  return `${estimated ? '~' : ''}${sign}${formatted}`;
}

export const Amount = forwardRef<HTMLSpanElement, AmountProps>(function Amount(
  {
    value,
    currency = 'AED',
    decimals = 2,
    minorUnits = true,
    tone = 'neutral',
    size = 'md',
    showSign,
    estimated = false,
    currencyDisplay = 'code',
    className,
    ...rest
  },
  ref,
) {
  const { locale } = useTheme();
  const formatted = formatAmount(value, {
    locale,
    currency,
    decimals,
    minorUnits,
    tone,
    ...(showSign !== undefined ? { showSign } : {}),
    estimated,
    currencyDisplay,
  });

  return (
    <span ref={ref} className={cx(amountClasses({ tone, size }), className)} dir="ltr" {...rest}>
      {formatted}
    </span>
  );
});

Amount.displayName = 'Amount';
