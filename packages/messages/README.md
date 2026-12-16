# `@silsilalabs/messages`

Zero-dependency English (`en`) and Arabic (`ar`) system message catalogue for Silsila Labs apps, with `{app}` / `{appFull}` brand placeholders, named parameters, and `Intl.PluralRules` support (including all 6 Arabic CLDR plural forms).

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

In React apps using `@silsilalabs/ui`, pass `messages` options to `<ThemeProvider>` and read them with `useMessages()`.
