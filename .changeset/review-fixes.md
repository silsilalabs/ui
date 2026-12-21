---
'@silsilalabs/ui': patch
'@silsilalabs/tokens': patch
---

Fix review findings on components added in beta.4:

- ChoiceCardGroup, ChoiceCard, ColorInput, ToggleGroup and InlineCombobox now pass native props (`id`, `data-*`, events) to their root element.
- CopyButton defaults to the full 44px size, and ColorInput's swatch button, ToggleGroup items and InlineCombobox's open button now meet the 44px touch target.
- InlineCombobox shows `--sl-focus-ring` when its input has keyboard focus.
- ColorInput starts from the theme's `--sl-primary` when no `value` or `defaultValue` is given, instead of a fixed colour.
- CopyButton's "Copied" state lasts for the new `--sl-duration-feedback` token (2000ms) unless `resetAfter` is set.
- Image renders when only `srcSet` is given.
- ErrorBoundary no longer resets an error thrown in the same update that changed `resetKeys`.
- CodeInput accepts pasted codes with spaces or dashes, and runs your `onFocus` and `onBlur` alongside its own.
