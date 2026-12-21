import { useMemo } from 'react';
import { createFormatter, type FormatLocaleOptions, type Formatter } from '@silsilalabs/messages';
import { useMessages } from '../foundations/MessagesContext.js';

export {
  createFormatter,
  currencyDecimals,
  formatCurrency,
  formatDate,
  formatDateRange,
  formatDateTime,
  formatList,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  formatTime,
  toIntlLocale,
  type CurrencyOptions,
  type DateInput,
  type DateOptions,
  type DateRangeOptions,
  type DateStyle,
  type DateTimeOptions,
  type FormatLocaleOptions,
  type Formatter,
  type ListOptions,
  type NumberingSystem,
  type NumberOptions,
  type PercentOptions,
  type RelativeTimeOptions,
  type TimeOptions,
} from '@silsilalabs/messages';

/**
 * Formatters bound to the current app locale (from `ThemeProvider` / `MessagesProvider`).
 *
 * ```tsx
 * const format = useFormatter();
 * format.currency(1250, { minorUnits: true }); // "AED 12.50" / "‏12.50 AED"
 * format.relativeTime(updatedAt);              // "3 hours ago" / "قبل ٣ ساعات"
 * ```
 */
export function useFormatter(defaults: FormatLocaleOptions = {}): Formatter {
  const { locale } = useMessages();
  const { region, numberingSystem, timeZone } = defaults;
  return useMemo(
    () =>
      createFormatter(locale, {
        ...(region !== undefined ? { region } : {}),
        ...(numberingSystem !== undefined ? { numberingSystem } : {}),
        ...(timeZone !== undefined ? { timeZone } : {}),
      }),
    [locale, region, numberingSystem, timeZone],
  );
}
