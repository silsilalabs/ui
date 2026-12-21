---
'@silsilalabs/ui': minor
---

New `ErrorBoundary` (`@silsilalabs/ui/error-boundary`): catches render errors below it and shows `ErrorState` with "Try again" (or your `fallback`), with `onError`, `onReset` and `resetKeys`. New server-rendering check in the test suite: every subpath imports in plain Node with no `window` or `document`, and the main components render to a string.
