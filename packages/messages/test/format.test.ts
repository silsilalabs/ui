import { describe, expect, it } from 'vitest';
import {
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
} from '../src/index.js';

// Strip bidi marks and non-breaking spaces so assertions read plainly.
const plain = (s: string) => s.replace(/[\u200e\u200f\u061c]/g, '').replace(/[\u00a0\u202f]/g, ' ');
const EASTERN = /[٠-٩]/;
const at = Date.UTC(2026, 11, 21, 9, 30);
const utc = { timeZone: 'UTC' } as const;

describe('toIntlLocale', () => {
  it('adds the region and optional digits', () => {
    expect(toIntlLocale('en')).toBe('en-AE');
    expect(toIntlLocale('ar')).toBe('ar-AE');
    expect(toIntlLocale('ar', { region: 'SA' })).toBe('ar-SA');
    expect(toIntlLocale('ar', { numberingSystem: 'arab' })).toBe('ar-AE-u-nu-arab');
    expect(toIntlLocale('fr-FR')).toBe('fr-FR');
  });
});

describe('numbers', () => {
  it('groups digits in both locales and can use Eastern Arabic digits', () => {
    expect(formatNumber(1234567.891, 'en', { maximumFractionDigits: 2 })).toBe('1,234,567.89');
    expect(plain(formatNumber(1234.5, 'ar'))).toBe('1,234.5');
    expect(formatNumber(1234.5, 'ar', { numberingSystem: 'arab' })).toMatch(EASTERN);
  });

  it('formats compact numbers and percentages', () => {
    expect(formatNumber(12500, 'en', { notation: 'compact' })).toBe('13K');
    expect(formatPercent(0.256, 'en')).toBe('26%');
    expect(formatPercent(25, 'en', { ratio: false })).toBe('25%');
    expect(plain(formatPercent(0.5, 'ar'))).toMatch(/50/);
  });
});

describe('currency', () => {
  it('uses the currency minor-unit digits', () => {
    expect(currencyDecimals('AED')).toBe(2);
    expect(currencyDecimals('KWD')).toBe(3);
    expect(currencyDecimals('JPY')).toBe(0);
  });

  it('formats major and minor units with the ISO code by default', () => {
    expect(plain(formatCurrency(12.5, 'en'))).toBe('AED 12.50');
    expect(plain(formatCurrency(1250, 'en', { minorUnits: true }))).toBe('AED 12.50');
    expect(plain(formatCurrency(1250, 'en', { currency: 'KWD', minorUnits: true }))).toBe(
      'KWD 1.250',
    );
    expect(plain(formatCurrency(-3, 'en', { currency: 'USD', display: 'symbol' }))).toBe('-$3.00');
    expect(plain(formatCurrency(5, 'en', { signDisplay: 'always' }))).toBe('+AED 5.00');
  });

  it('formats Arabic currency with Arabic digits on request', () => {
    expect(plain(formatCurrency(12.5, 'ar'))).toContain('12.50');
    expect(plain(formatCurrency(12.5, 'ar'))).toContain('AED');
    expect(formatCurrency(12.5, 'ar', { numberingSystem: 'arab' })).toMatch(EASTERN);
  });
});

describe('dates and times', () => {
  it('formats dates, times and ranges in a fixed time zone', () => {
    expect(formatDate(at, 'en', utc)).toBe('21 Dec 2026');
    expect(formatDate(new Date(at), 'en', { ...utc, style: 'long' })).toBe('21 December 2026');
    expect(formatDate(at, 'en', { ...utc, style: { month: 'short', year: 'numeric' } })).toBe(
      'Dec 2026',
    );
    expect(formatTime(at, 'en', { ...utc, hour12: false })).toBe('09:30');
    expect(formatDateTime(at, 'en', { ...utc, hour12: false })).toMatch(/21 Dec 2026.*09:30/);
    expect(formatDateRange(at, at + 3 * 86_400_000, 'en', utc)).toMatch(/^21\s?–\s?24 Dec 2026$/);
  });

  it('uses Arabic month names in Arabic', () => {
    expect(formatDate(at, 'ar', { ...utc, style: 'long' })).toContain('ديسمبر');
    expect(formatDate(at, 'ar', { ...utc, numberingSystem: 'arab' })).toMatch(EASTERN);
  });
});

describe('relative time', () => {
  const now = at;
  const hour = 3_600_000;
  const day = 24 * hour;

  it('picks the largest unit that fits', () => {
    expect(formatRelativeTime(now - 3 * hour, 'en', { now })).toBe('3 hours ago');
    expect(formatRelativeTime(now + 2 * day, 'en', { now })).toBe('in 2 days');
    expect(formatRelativeTime(now - day, 'en', { now })).toBe('yesterday');
    expect(formatRelativeTime(now - day, 'en', { now, numeric: 'always' })).toBe('1 day ago');
    expect(formatRelativeTime(now - 10_000, 'en', { now })).toBe('10 seconds ago');
    expect(formatRelativeTime(now, 'en', { now })).toBe('now');
    expect(formatRelativeTime(now - 40 * day, 'en', { now })).toBe('last month');
    expect(formatRelativeTime(now - 2 * day, 'en', { now, unit: 'hour' })).toBe('48 hours ago');
  });

  it('uses Arabic plural forms', () => {
    expect(formatRelativeTime(now - day, 'ar', { now })).toBe('أمس');
    expect(formatRelativeTime(now - 2 * day, 'ar', { now, numeric: 'always' })).toBe('قبل يومين');
    expect(formatRelativeTime(now - 3 * hour, 'ar', { now })).toBe('قبل 3 ساعات');
    expect(formatRelativeTime(now - 11 * hour, 'ar', { now })).toBe('قبل 11 ساعة');
  });
});

describe('lists and the bound formatter', () => {
  it('joins lists in both languages', () => {
    expect(formatList(['Rent', 'Food', 'Fuel'], 'en')).toBe('Rent, Food, and Fuel');
    expect(formatList(['الإيجار', 'الطعام'], 'ar')).toBe('الإيجار والطعام');
  });

  it('binds defaults once', () => {
    const f = createFormatter('ar', { numberingSystem: 'arab', timeZone: 'UTC' });
    expect(f.intlLocale).toBe('ar-AE-u-nu-arab');
    expect(f.number(42)).toBe('٤٢');
    expect(f.currency(1250, { minorUnits: true })).toMatch(EASTERN);
    expect(f.date(at)).toMatch(EASTERN);
    expect(f.relativeTime(at - 3_600_000, { now: at })).toContain('ساعة');
    expect(f.percent(0.1)).toMatch(EASTERN);
    expect(f.list(['أ', 'ب'])).toBe('أ وب');
    expect(f.time(at)).toMatch(EASTERN);
    expect(f.dateTime(at)).toMatch(EASTERN);
    expect(f.dateRange(at, at + 86_400_000)).toMatch(EASTERN);
  });
});
