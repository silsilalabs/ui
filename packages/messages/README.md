# `@silsilalabs/messages`

Zero-dependency English (`en`) and Arabic (`ar`) system message catalogue for Silsila Labs apps, with `{app}` / `{appFull}` brand placeholders, named parameters, and `Intl.PluralRules` support (including all 6 Arabic CLDR plural forms).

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

## Adding a new shared key

1. Add the key to both [`src/en.ts`](src/en.ts) and [`src/ar.ts`](src/ar.ts) (TypeScript enforces 1:1 key parity).
2. For counted strings, provide CLDR plural forms (`zero`, `one`, `two`, `few`, `many`, `other` in Arabic; `zero`/`one`/`other` in English).
3. Run `npm run check` to verify parity and plural rule tests.

## Releases & provenance

Published to npm via passwordless GitHub Actions OIDC Trusted Publishing with npm provenance attestations from [`silsilalabs/ui`](https://github.com/silsilalabs/ui).
