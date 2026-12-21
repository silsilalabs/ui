---
'@silsilalabs/ui': minor
---

New `@silsilalabs/ui/hooks` subpath (also exported from the root): `useMediaQuery`, `usePrefersReducedMotion`, `usePrefersDarkScheme`, `useDisclosure`, `useFocusTrap` with `getTabbableElements` (`useToast` stays in `@silsilalabs/ui/toast`). All of them are safe to call during server rendering.
