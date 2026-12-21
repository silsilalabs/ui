# `@silsilalabs/messages`

Zero-dependency English (`en`) and Arabic (`ar`) system message catalogue and locale-aware formatters for Silsila Labs apps, with `{app}` / `{appFull}` brand placeholders, named parameters, and `Intl.PluralRules` support (including all 6 Arabic CLDR plural forms).

## Install

```sh
npm install @silsilalabs/messages
```

Note: `@silsilalabs/ui` already depends on and re-exports `createMessages`, `MessagesProvider`, and `useMessages`.

## Usage

```ts
import { createMessages } from '@silsilalabs/messages';

const messages = createMessages({
  locale: 'en',
  app: 'Sifr',
  appFull: 'Sifr Budget Tracker',
  appAr: 'صفر',
  appFullAr: 'صفر لتتبع الميزانية',
  overrides: {
    en: { 'empty.nothingHere.title': 'No transactions yet' },
    ar: { 'empty.nothingHere.title': 'لا توجد معاملات بعد' },
  },
});

messages.t('auth.signInTitle');                 // "Sign in to Sifr"
messages.t('filter.activeCount', { count: 3 }); // "3 active filters"
messages.t('error.network.offline');            // "You are offline. Changes will sync once you reconnect."
```

## Extending with app-specific keys

Use `.extend()` to add typed app-owned keys on top of the shared catalogue without losing type safety on built-in keys:

```ts
const sifrMessages = messages.extend({
  en: { 'budget.overLimit': 'Over budget by {amount}' },
  ar: { 'budget.overLimit': 'تجاوز الميزانية بمقدار {amount}' },
});

sifrMessages.t('budget.overLimit', { amount: 'AED 120.00' });
```

## Formatting numbers, money, dates and relative time

Locale-aware helpers on `Intl`, with no dependencies, so web and React Native apps print the same thing. App locales map to `en-AE` / `ar-AE` by default; pass `region` to change it, and `numberingSystem: 'arab'` for Eastern Arabic digits (٠١٢٣).

```ts
import { createFormatter, formatCurrency, formatRelativeTime } from '@silsilalabs/messages';

formatCurrency(1250, 'en', { minorUnits: true });         // "AED 12.50"
formatCurrency(1250, 'en', { currency: 'KWD', minorUnits: true }); // "KWD 1.250" (currency's own decimals)
formatRelativeTime(Date.now() - 3 * 3_600_000, 'ar');      // "قبل 3 ساعات"

const f = createFormatter('ar', { numberingSystem: 'arab', timeZone: 'Asia/Dubai' });
f.number(1234.5);        // "١٬٢٣٤٫٥"
f.date(new Date());      // "٢١‏/١٢‏/٢٠٢٦"
f.relativeTime(lastSync); // "أمس"
```

Also: `formatNumber` (incl. `notation: 'compact'`), `formatPercent`, `formatDate` (preset or full `Intl.DateTimeFormat` options), `formatTime`, `formatDateTime`, `formatDateRange`, `formatList`, `currencyDecimals`, `toIntlLocale`. Arabic plural forms in relative time come from CLDR (`قبل يومين`, `قبل 11 ساعة`). In React, `useFormatter()` from `@silsilalabs/ui/format` binds these to the current app locale.

## Adding a new shared key

1. Add the key to both [`src/en.ts`](src/en.ts) and [`src/ar.ts`](src/ar.ts) (TypeScript enforces 1:1 key parity).
2. For counted strings, provide CLDR plural forms (`zero`, `one`, `two`, `few`, `many`, `other` in Arabic; `zero`/`one`/`other` in English).
3. Run `npm run check` to verify parity and plural rule tests.

## Releases & provenance

Published to npm via passwordless GitHub Actions OIDC Trusted Publishing with npm provenance attestations from [`silsilalabs/ui`](https://github.com/silsilalabs/ui).
