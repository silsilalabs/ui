---
'@silsilalabs/messages': minor
'@silsilalabs/ui': minor
---

Locale-aware formatters for English and Arabic: `formatNumber`, `formatPercent`, `formatCurrency` (minor units, the currency's own decimals), `formatDate`, `formatTime`, `formatDateTime`, `formatDateRange`, `formatRelativeTime` ("yesterday", "قبل يومين"), `formatList`, `createFormatter` and `toIntlLocale`, with optional region, Eastern Arabic digits and time zone. They live in `@silsilalabs/messages` so React Native apps can use them. `@silsilalabs/ui` re-exports them from a new `./format` subpath (and the root) with a `useFormatter()` hook bound to the current locale.
