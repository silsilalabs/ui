import type { Locale } from './types.js';

/**
 * Locale-aware formatting for numbers, money, dates and relative time, built on `Intl`.
 * Zero dependencies, so React web apps and React Native apps share the same output.
 */

export type NumberingSystem = 'latn' | 'arab';
export type DateInput = Date | number | string;

export interface FormatLocaleOptions {
  /** BCP 47 region used with the app locale. Defaults to `AE` (so `en-AE`, `ar-AE`). */
  readonly region?: string;
  /**
   * Digits to use. Defaults to the region's convention (`latn` for `ar-AE`).
   * Pass `arab` for Eastern Arabic digits (٠١٢٣).
   */
  readonly numberingSystem?: NumberingSystem;
  /** IANA time zone for dates and times. Defaults to the device time zone. */
  readonly timeZone?: string;
}

/** Turn an app locale (`en` / `ar`) into a full BCP 47 tag such as `ar-AE-u-nu-arab`. */
export function toIntlLocale(locale: Locale | string, options: FormatLocaleOptions = {}): string {
  const { region = 'AE', numberingSystem } = options;
  const base = locale.includes('-') ? locale : `${locale}-${region}`;
  return numberingSystem ? `${base}-u-nu-${numberingSystem}` : base;
}

const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat | Intl.RelativeTimeFormat>();

function cached<T extends Intl.NumberFormat | Intl.DateTimeFormat | Intl.RelativeTimeFormat>(
  kind: string,
  locale: string,
  options: object,
  make: () => T,
): T {
  const key = `${kind}|${locale}|${JSON.stringify(options)}`;
  let hit = cache.get(key) as T | undefined;
  if (!hit) {
    hit = make();
    if (cache.size > 200) cache.clear();
    cache.set(key, hit);
  }
  return hit;
}

function numberFormat(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  return cached('n', locale, options, () => new Intl.NumberFormat(locale, options));
}

function dateFormat(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  return cached('d', locale, options, () => new Intl.DateTimeFormat(locale, options));
}

function toDate(value: DateInput): Date {
  return value instanceof Date ? value : new Date(value);
}

// ── Numbers ────────────────────────────────────────────────────────────────

export interface NumberOptions extends FormatLocaleOptions {
  readonly minimumFractionDigits?: number;
  readonly maximumFractionDigits?: number;
  readonly useGrouping?: boolean;
  /** `compact` gives 1.2K / ١٫٢ ألف. */
  readonly notation?: 'standard' | 'compact';
  readonly signDisplay?: 'auto' | 'always' | 'exceptZero' | 'never';
}

export function formatNumber(
  value: number,
  locale: Locale | string,
  options: NumberOptions = {},
): string {
  const { region, numberingSystem, timeZone: _tz, ...intl } = options;
  const tag = toIntlLocale(locale, {
    ...(region !== undefined ? { region } : {}),
    ...(numberingSystem !== undefined ? { numberingSystem } : {}),
  });
  return numberFormat(tag, intl).format(value);
}

export interface PercentOptions extends NumberOptions {
  /** Treat `value` as a ratio (0.25 → 25%). Defaults to `true`; pass `false` for 25 → 25%. */
  readonly ratio?: boolean;
}

export function formatPercent(
  value: number,
  locale: Locale | string,
  options: PercentOptions = {},
): string {
  const { ratio = true, maximumFractionDigits = 0, ...rest } = options;
  const { region, numberingSystem, timeZone: _tz, ...intl } = rest;
  const tag = toIntlLocale(locale, {
    ...(region !== undefined ? { region } : {}),
    ...(numberingSystem !== undefined ? { numberingSystem } : {}),
  });
  return numberFormat(tag, { ...intl, style: 'percent', maximumFractionDigits }).format(
    ratio ? value : value / 100,
  );
}

// ── Money ──────────────────────────────────────────────────────────────────

/** Number of minor-unit digits for an ISO 4217 currency (AED 2, KWD 3, JPY 0). */
export function currencyDecimals(currency: string): number {
  return (
    numberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2
  );
}

export interface CurrencyOptions extends FormatLocaleOptions {
  /** ISO 4217 code. Defaults to `AED`. */
  readonly currency?: string;
  /** `value` is in minor units (fils, cents). Defaults to `false`. */
  readonly minorUnits?: boolean;
  /** Fraction digits. Defaults to the currency's own (2 for AED, 3 for KWD, 0 for JPY). */
  readonly decimals?: number;
  /** Defaults to `code` (AED 12.50), which reads the same in English and Arabic. */
  readonly display?: 'code' | 'symbol' | 'narrowSymbol' | 'name';
  readonly signDisplay?: 'auto' | 'always' | 'exceptZero' | 'never';
  readonly notation?: 'standard' | 'compact';
}

export function formatCurrency(
  value: number,
  locale: Locale | string,
  options: CurrencyOptions = {},
): string {
  const {
    currency = 'AED',
    minorUnits = false,
    decimals = currencyDecimals(currency),
    display = 'code',
    signDisplay,
    notation,
    region,
    numberingSystem,
  } = options;
  const tag = toIntlLocale(locale, {
    ...(region !== undefined ? { region } : {}),
    ...(numberingSystem !== undefined ? { numberingSystem } : {}),
  });
  const major = minorUnits ? value / 10 ** decimals : value;
  return numberFormat(tag, {
    style: 'currency',
    currency,
    currencyDisplay: display,
    ...(notation === 'compact'
      ? { notation, maximumFractionDigits: 1 }
      : { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
    ...(signDisplay !== undefined ? { signDisplay } : {}),
  }).format(major);
}

// ── Dates and times ────────────────────────────────────────────────────────

export type DateStyle = 'full' | 'long' | 'medium' | 'short';

export interface DateOptions extends FormatLocaleOptions {
  /** A preset, or full `Intl.DateTimeFormat` options. Defaults to `medium` (21 Dec 2026). */
  readonly style?: DateStyle | Intl.DateTimeFormatOptions;
}

function dateTag(locale: Locale | string, options: FormatLocaleOptions): string {
  return toIntlLocale(locale, {
    ...(options.region !== undefined ? { region: options.region } : {}),
    ...(options.numberingSystem !== undefined ? { numberingSystem: options.numberingSystem } : {}),
  });
}

function withZone(
  base: Intl.DateTimeFormatOptions,
  timeZone: string | undefined,
): Intl.DateTimeFormatOptions {
  return timeZone !== undefined ? { ...base, timeZone } : base;
}

export function formatDate(
  value: DateInput,
  locale: Locale | string,
  options: DateOptions = {},
): string {
  const { style = 'medium', timeZone } = options;
  const base = typeof style === 'string' ? { dateStyle: style } : style;
  return dateFormat(dateTag(locale, options), withZone(base, timeZone)).format(toDate(value));
}

export interface TimeOptions extends FormatLocaleOptions {
  readonly style?: DateStyle;
  /** Force 12- or 24-hour clock. Defaults to the locale's. */
  readonly hour12?: boolean;
}

export function formatTime(
  value: DateInput,
  locale: Locale | string,
  options: TimeOptions = {},
): string {
  const { style = 'short', hour12, timeZone } = options;
  return dateFormat(
    dateTag(locale, options),
    withZone({ timeStyle: style, ...(hour12 !== undefined ? { hour12 } : {}) }, timeZone),
  ).format(toDate(value));
}

export interface DateTimeOptions extends FormatLocaleOptions {
  readonly dateStyle?: DateStyle;
  readonly timeStyle?: DateStyle;
  readonly hour12?: boolean;
}

export function formatDateTime(
  value: DateInput,
  locale: Locale | string,
  options: DateTimeOptions = {},
): string {
  const { dateStyle = 'medium', timeStyle = 'short', hour12, timeZone } = options;
  return dateFormat(
    dateTag(locale, options),
    withZone({ dateStyle, timeStyle, ...(hour12 !== undefined ? { hour12 } : {}) }, timeZone),
  ).format(toDate(value));
}

export interface DateRangeOptions extends DateOptions {}

/** "21–24 Dec 2026", collapsing the shared parts of the two dates. */
export function formatDateRange(
  start: DateInput,
  end: DateInput,
  locale: Locale | string,
  options: DateRangeOptions = {},
): string {
  const { style = 'medium', timeZone } = options;
  const base = typeof style === 'string' ? { dateStyle: style } : style;
  return dateFormat(dateTag(locale, options), withZone(base, timeZone)).formatRange(
    toDate(start),
    toDate(end),
  );
}

// ── Relative time ──────────────────────────────────────────────────────────

const UNITS: readonly [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 60 * 60 * 1000],
  ['month', 30 * 24 * 60 * 60 * 1000],
  ['week', 7 * 24 * 60 * 60 * 1000],
  ['day', 24 * 60 * 60 * 1000],
  ['hour', 60 * 60 * 1000],
  ['minute', 60 * 1000],
  ['second', 1000],
];

export interface RelativeTimeOptions extends FormatLocaleOptions {
  /** Reference time. Defaults to now. */
  readonly now?: DateInput;
  /** `auto` (default) gives "yesterday" / "أمس"; `always` gives "1 day ago". */
  readonly numeric?: 'auto' | 'always';
  readonly style?: 'long' | 'short' | 'narrow';
  /** Force a unit instead of picking the largest one that fits. */
  readonly unit?: Intl.RelativeTimeFormatUnit;
}

/** "3 hours ago", "in 2 days", "yesterday", "قبل ٣ ساعات", "أمس". */
export function formatRelativeTime(
  value: DateInput,
  locale: Locale | string,
  options: RelativeTimeOptions = {},
): string {
  const { now = Date.now(), numeric = 'auto', style = 'long', unit } = options;
  const diff = toDate(value).getTime() - toDate(now).getTime();
  const tag = dateTag(locale, options);
  const rtf = cached(
    'r',
    tag,
    { numeric, style },
    () => new Intl.RelativeTimeFormat(tag, { numeric, style }),
  );

  if (unit) {
    const ms = UNITS.find(([u]) => u === unit)?.[1] ?? 1000;
    return rtf.format(Math.round(diff / ms), unit);
  }
  for (const [u, ms] of UNITS) {
    if (Math.abs(diff) >= ms || u === 'second') {
      return rtf.format(Math.round(diff / ms), u);
    }
  }
  return rtf.format(0, 'second');
}

// ── Lists ──────────────────────────────────────────────────────────────────

export interface ListOptions extends FormatLocaleOptions {
  readonly type?: 'conjunction' | 'disjunction' | 'unit';
  readonly style?: 'long' | 'short' | 'narrow';
}

/** "Rent, Food and Fuel" / "الإيجار والطعام والوقود". */
export function formatList(
  items: readonly string[],
  locale: Locale | string,
  options: ListOptions = {},
): string {
  const { type = 'conjunction', style = 'long' } = options;
  return new Intl.ListFormat(dateTag(locale, options), { type, style }).format(items);
}

// ── Bound formatter ────────────────────────────────────────────────────────

export interface Formatter {
  /** The BCP 47 tag in use, e.g. `ar-AE`. */
  readonly intlLocale: string;
  number(value: number, options?: NumberOptions): string;
  percent(value: number, options?: PercentOptions): string;
  currency(value: number, options?: CurrencyOptions): string;
  date(value: DateInput, options?: DateOptions): string;
  time(value: DateInput, options?: TimeOptions): string;
  dateTime(value: DateInput, options?: DateTimeOptions): string;
  dateRange(start: DateInput, end: DateInput, options?: DateRangeOptions): string;
  relativeTime(value: DateInput, options?: RelativeTimeOptions): string;
  list(items: readonly string[], options?: ListOptions): string;
}

/** Bind every formatter to one locale and shared defaults (region, digits, time zone). */
export function createFormatter(
  locale: Locale | string,
  defaults: FormatLocaleOptions = {},
): Formatter {
  return {
    intlLocale: toIntlLocale(locale, defaults),
    number: (v, o) => formatNumber(v, locale, { ...defaults, ...o }),
    percent: (v, o) => formatPercent(v, locale, { ...defaults, ...o }),
    currency: (v, o) => formatCurrency(v, locale, { ...defaults, ...o }),
    date: (v, o) => formatDate(v, locale, { ...defaults, ...o }),
    time: (v, o) => formatTime(v, locale, { ...defaults, ...o }),
    dateTime: (v, o) => formatDateTime(v, locale, { ...defaults, ...o }),
    dateRange: (s, e, o) => formatDateRange(s, e, locale, { ...defaults, ...o }),
    relativeTime: (v, o) => formatRelativeTime(v, locale, { ...defaults, ...o }),
    list: (items, o) => formatList(items, locale, { ...defaults, ...o }),
  };
}
