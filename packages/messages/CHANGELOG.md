# @silsilalabs/messages

## 1.0.0-beta.11

### Patch Changes

- 099c4b1: Accessibility fixes: the Sidebar collapse button is now named "Sidebar" (new `nav.sidebar`
  message, with Arabic) and sets `aria-expanded` and `aria-controls`; Dialog and Sheet link their
  `description` with `aria-describedby` and show it even without a title; Select, Combobox,
  DatePicker, DateRangePicker, RadioGroup, ChoiceCardGroup, MultiSelect, TagInput and
  ColorSwatchPicker link their hint (or error) to the control; Checkbox links its error.

## 1.0.0-beta.10

No changes in this release.

## 1.0.0-beta.9

No changes in this release.

## 1.0.0-beta.8

No changes in this release.

## 1.0.0-beta.7

### Minor Changes

- eeaec74: Table: column resizing. Turn it on with `resizableColumns` (or `resizable` on one column) and set starting widths with each column's `width`, `minWidth` and `maxWidth`. People drag a header's edge or focus it and use the arrow keys (Shift for bigger steps, Home and End for the limits, flipped in right-to-left); double-click restores the starting width. `columnWidths` and `onColumnResize` let an app save widths. New message `table.resizeColumn` in English and Arabic.
  
  Fix: a Table with `layout="table"` no longer disappears on screens narrower than 640px; only responsive tables switch to cards there.

## 1.0.0-beta.6

### Minor Changes

- 5ad50d0: Add date and time components:
  
  - `Calendar` and `RangeCalendar` (`@silsilalabs/ui/calendar`): a month grid shown inline, with min and max dates, unavailable days, an error message and an optional second month.
  - `TimePicker` (`@silsilalabs/ui/time-picker`): a time of day typed or stepped by parts, in and out as 24-hour `HH:mm`.
  - `DateTimeField` (`@silsilalabs/ui/date-time-field`): a date and time in one field with a calendar popover, as `YYYY-MM-DDTHH:mm`.
  - `DateRangePicker`'s calendar now shows the days between the start and end in the secondary colour, and calendar days grow to 44px on touch screens.
  - New messages `date.calendar`, `date.time` and `date.dateTime` in English and Arabic.
- 57cbfc1: Add `VirtualList` with infinite scroll (`@silsilalabs/ui/virtual-list`), `ReorderableList` for drag and keyboard reordering (`@silsilalabs/ui/reorderable-list`), `PullToRefresh` (`@silsilalabs/ui/pull-to-refresh`) and `Drawer`, which docks beside the content on wide screens and opens as a sheet on narrow ones (`@silsilalabs/ui/drawer`). New messages `action.reorder`, `action.refresh` and `loading.refreshing` in English and Arabic.
- 3e7b123: Add `Tour` (`@silsilalabs/ui/tour`), a product tour of tips that point at parts of the page with Back, Next and Skip. New messages `tour.next`, `tour.done` and `tour.skip` in English and Arabic.
- 26733ec: Add `Rating` and `RatingDisplay` (`@silsilalabs/ui/rating`), `PhoneField` with a country code picker (`@silsilalabs/ui/phone-field`), and `CommandPalette` opened with Cmd+K or Ctrl+K (`@silsilalabs/ui/command-palette`), with English and Arabic messages for each.

## 1.0.0-beta.5

No changes in this release.

## 1.0.0-beta.4

### Minor Changes

- 9c8daff: New `ChoiceCardGroup` and `ChoiceCard` (`@silsilalabs/ui/choice-card`): whole-card options with a title, description, icon and an end slot for a price or badge, as a radio group (default) or a checkbox group (`selectionMode="multiple"`). New `ColorInput` (`./color-input`): free colour choice with a hex field and a swatch button that opens a saturation/brightness area and a hue slider; `onChange` gets uppercase `#RRGGBB`. Message `input.pickColor` in English and Arabic.
- a5b4d38: New `AvatarGroup` (overlapping avatars with a "+N"), `NotificationDot` (dot or count on an icon, with a screen-reader label), `Image` (aspect ratio, lazy loading and a fallback when it fails), `ScrollArea` (focusable, named scrolling region with edge shadows) and `ToggleGroup` (toggle buttons in single or multiple mode), each with its own subpath. Messages `a11y.moreAvatars` and `a11y.newNotifications`, with Arabic plural forms.
- 98b6124: Locale-aware formatters for English and Arabic: `formatNumber`, `formatPercent`, `formatCurrency` (minor units, the currency's own decimals), `formatDate`, `formatTime`, `formatDateTime`, `formatDateRange`, `formatRelativeTime` ("yesterday", "قبل يومين"), `formatList`, `createFormatter` and `toIntlLocale`, with optional region, Eastern Arabic digits and time zone. They live in `@silsilalabs/messages` so React Native apps can use them. `@silsilalabs/ui` re-exports them from a new `./format` subpath (and the root) with a `useFormatter()` hook bound to the current locale.
- be34ef0: Add token-driven marketing pieces for public sites: `Hero` (eyebrow, display title, description, actions, media, note), `Section` (eyebrow, title, description over any content, as a labelled region), `FeatureGrid` (icon, title and description list in 2 to 4 columns) and `Footer` (brand, link groups in a labelled nav, legal row). Each has its own subpath (`/hero`, `/section`, `/feature-grid`, `/footer`). Adds the `nav.footer` message in English and Arabic.
- 4fcee60: New `CodeInput` (`./code-input`): one-time code or PIN in separate boxes over a single input, so paste, SMS autofill and screen readers work; `kind`, `secret`, `onComplete`. New `Stepper` (`./stepper`) for multi-step forms and onboarding, with `aria-current="step"`, a spoken "Step 2 of 4" and optional going back to completed steps. New `Timeline` (`./timeline`) for event history. Messages `input.codeLabel`, `input.codeHint`, `step.progress`, `step.completed` and `step.current` in English and Arabic.
- ceeb13a: Field additions, all backwards compatible:
  
  - `PasswordField`: `renderToggle` lets an app supply its own show/hide control; `visible`, `defaultVisible`, `onVisibleChange` and `hideToggle` control the state.
  - `Slider`: new `marks` prop (`true` for one tick per `step`, or an array of values with optional labels).
  - New `RangeSlider` (two thumbs, `[start, end]` value) in the `./slider` subpath.
  - New `FileInput` in the `./file-drop` subpath: a compact single-file field that sits in a form row.
  - messages: new `input.noFileChosen` key (English and Arabic).
- 027a897: New `NavLink` (`@silsilalabs/ui/nav-link`): header navigation link with an active state that sets `aria-current`. New `CodeBlock` (`./code-block`): monospace block with a copy button that always reads left to right. New `CopyButton` (`./copy-button`) that copies text and announces "Copied". New `Kbd` (`./kbd`) for keys and shortcuts. Messages: `action.copy`, `action.copied` and `a11y.code` in English and Arabic.

## 1.0.0-beta.3

No changes in this release.

## 1.0.0-beta.2

### Minor Changes

- de396f1: New `ButtonLink` (`@silsilalabs/ui/button-link`): a real `<a>` with Button's variants, sizes and icons. `external` opens a new tab safely and announces it with the new `a11y.opensInNewTab` message; `disabled` removes `href`, sets `aria-disabled` and leaves the tab order. `buttonVariants` is now exported.

## 1.0.0-beta.1

### Patch Changes

- Switch package publishing to passwordless GitHub Actions OIDC Trusted Publishing with npm provenance and document release verification in package READMEs.

## 1.0.0-beta.0

### Major Changes

- 6b7ba24: Initial `1.0.0-beta` release of the shared Silsila Labs design system:
  
  - **`@silsilalabs/tokens`**: Extended semantic token catalogue (`tokens.json`) generating cascade-layered `tokens.css`, typed `tokens.ts`, and React Native `tokens.native.ts` (including Sabr's OLED `black` mode). Added brands for `sifr` (`qadr` alias), `zewar`, `khabar` (Cinema Claret), and `sabr`, all verified to WCAG 2.2 AA contrast thresholds.
  - **`@silsilalabs/messages`**: Zero-dependency English and Arabic system message catalogue with `{app}` / `{appFull}` interpolation, named parameters, and `Intl.PluralRules` support (including all 6 Arabic CLDR plural forms).
  - **`@silsilalabs/ui`**: Full React 19 component library built on React Aria Components with cascade-layered CSS (`@layer sl.reset, sl.tokens, sl.components;`), logical RTL properties, tree-shakeable per-component subpath exports, responsive phone/desktop patterns, and backward-compatible v0.3.0 token and logo exports.
  
  ### Migration notes from v0.3.0
  
  - Existing `@silsilalabs/ui/tokens.css`, `@silsilalabs/ui/tokens.json`, and `@silsilalabs/ui/logos/*.svg` exports remain backward compatible.
  - `--sl-amber` is deprecated in favour of `--sl-highlight` (both remain emitted in `tokens.css` during the `1.x` migration window).
  - Apps consuming the component library should import `@silsilalabs/ui/styles.css` once at entry, wrap the root tree in `<ThemeProvider>`, and remove legacy `sync:ui` CSS snapshots (`src/silsila-tokens.css`).
