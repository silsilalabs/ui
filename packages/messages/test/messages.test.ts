import { describe, expect, it } from 'vitest';
import { ar, createMessages, directionForLocale, en, type MessageValue } from '../src/index.js';

function extractPlaceholders(value: MessageValue): string[] {
  const strings =
    typeof value === 'string'
      ? [value]
      : Object.values(value).filter((v): v is string => typeof v === 'string');
  const set = new Set<string>();
  for (const text of strings) {
    for (const match of text.matchAll(/\{([a-zA-Z0-9_]+)\}/g)) {
      if (match[1]) set.add(match[1]);
    }
  }
  return [...set].sort();
}

describe('@silsilalabs/messages catalogue parity', () => {
  it('has exact 1:1 key parity between English and Arabic catalogues', () => {
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort());
  });

  it('has non-empty entries and matching placeholder names across English and Arabic', () => {
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      const enVal = en[key];
      const arVal = ar[key];
      expect(enVal, `en.${key}`).toBeTruthy();
      expect(arVal, `ar.${key}`).toBeTruthy();

      if (typeof enVal === 'string') {
        expect(typeof arVal, `ar.${key} should be string`).toBe('string');
      } else {
        expect(typeof arVal, `ar.${key} should be plural object`).toBe('object');
      }
      expect(extractPlaceholders(arVal), `placeholders for ${key}`).toEqual(
        extractPlaceholders(enVal),
      );
    }
  });
});

describe('createMessages()', () => {
  it('resolves direction from locale', () => {
    expect(directionForLocale('en')).toBe('ltr');
    expect(directionForLocale('ar')).toBe('rtl');
    expect(createMessages({ locale: 'en' }).dir).toBe('ltr');
    expect(createMessages({ locale: 'ar' }).dir).toBe('rtl');
  });

  it('interpolates {app}, {appFull}, and named parameters in English and Arabic', () => {
    const msgsEn = createMessages({
      locale: 'en',
      app: 'Sifr',
      appFull: 'Sifr Budget Tracker',
      appAr: 'صفر',
      appFullAr: 'صفر لتتبع الميزانية',
    });

    expect(msgsEn.t('auth.signInTitle')).toBe('Sign in to Sifr');
    expect(msgsEn.t('confirm.signOut.body')).toContain('Sifr Budget Tracker');
    expect(msgsEn.t('validation.outOfRange', { min: 1, max: 100 })).toBe(
      'Enter a value between 1 and 100.',
    );

    const msgsAr = msgsEn.extend({ locale: 'ar' });
    expect(msgsAr.t('auth.signInTitle')).toBe('تسجيل الدخول إلى صفر');
    expect(msgsAr.t('confirm.signOut.body')).toContain('صفر لتتبع الميزانية');
    expect(msgsAr.t('auth.signInLinkSent', { email: 'demo@example.com' })).toContain(
      'demo@example.com',
    );
  });

  it('formats English plurals through Intl.PluralRules', () => {
    const msgs = createMessages({ locale: 'en' });
    expect(msgs.t('filter.activeCount', { count: 0 })).toBe('No active filters');
    expect(msgs.t('filter.activeCount', { count: 1 })).toBe('1 active filter');
    expect(msgs.t('filter.activeCount', { count: 4 })).toBe('4 active filters');
    expect(msgs.t('validation.tooShort', { min: 1 })).toBe('Enter at least 1 character.');
    expect(msgs.t('validation.tooShort', { min: 8 })).toBe('Enter at least 8 characters.');
  });

  it('formats all 6 Arabic CLDR plural categories through Intl.PluralRules', () => {
    const msgs = createMessages({ locale: 'ar' });
    expect(msgs.t('filter.activeCount', { count: 0 })).toBe('لا توجد فلاتر نشطة'); // zero
    expect(msgs.t('filter.activeCount', { count: 1 })).toBe('فلتر واحد نشط'); // one
    expect(msgs.t('filter.activeCount', { count: 2 })).toBe('فلتران نشطان'); // two
    expect(msgs.t('filter.activeCount', { count: 5 })).toBe('5 فلاتر نشطة'); // few (3..10)
    expect(msgs.t('filter.activeCount', { count: 15 })).toBe('15 فلترًا نشطًا'); // many (11..99)
    expect(msgs.t('filter.activeCount', { count: 100 })).toBe('100 فلتر نشط'); // other (100+)
  });

  it('allows apps to override built-in keys and merge custom keys via overrides and extend()', () => {
    const zewar = createMessages({
      locale: 'en',
      app: 'Zewar',
      overrides: {
        en: {
          'empty.nothingHere.title': 'No pieces yet',
          'zewar.rates.stale': 'Rates are over {minutes} minutes old.',
        },
        ar: {
          'empty.nothingHere.title': 'لا توجد قطع بعد',
          'zewar.rates.stale': 'مضى على الأسعار أكثر من {minutes} دقيقة.',
        },
      },
    });

    expect(zewar.t('empty.nothingHere.title')).toBe('No pieces yet');
    expect(zewar.t('zewar.rates.stale', { minutes: 15 })).toBe('Rates are over 15 minutes old.');
    expect(zewar.t('status.saved')).toBe('Saved.');
    expect(zewar.has('zewar.rates.stale')).toBe(true);
    expect(zewar.has('nonexistent.key')).toBe(false);
    expect(zewar.t('nonexistent.key')).toBe('nonexistent.key');

    const zewarAr = zewar.extend({ locale: 'ar' });
    expect(zewarAr.t('empty.nothingHere.title')).toBe('لا توجد قطع بعد');
    expect(zewarAr.t('zewar.rates.stale', { minutes: 15 })).toBe(
      'مضى على الأسعار أكثر من 15 دقيقة.',
    );
  });
});
