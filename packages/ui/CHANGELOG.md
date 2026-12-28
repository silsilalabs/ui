# @silsilalabs/ui

## 1.0.0-beta.11

### Patch Changes

- 099c4b1: Accessibility fixes: the Sidebar collapse button is now named "Sidebar" (new `nav.sidebar`
  message, with Arabic) and sets `aria-expanded` and `aria-controls`; Dialog and Sheet link their
  `description` with `aria-describedby` and show it even without a title; Select, Combobox,
  DatePicker, DateRangePicker, RadioGroup, ChoiceCardGroup, MultiSelect, TagInput and
  ColorSwatchPicker link their hint (or error) to the control; Checkbox links its error.
- 627595d: Corrects the form adapter's comments: `registerField` and `useRegisterField` are for TextField,
  TextArea and PasswordField; MoneyField, NumberField and SearchField give a value and use
  `useFormField`. Comments only.
- 7bb4a71: Right-to-left and Arabic fixes: Pagination's Previous chevron now flips in Arabic (new
  `flipLeadingIconInRtl` on Button and ButtonLink), ContextMenu opened from the keyboard anchors to
  the element's start corner in Arabic, and CodeInput and PhoneField turn Arabic-Indic digits
  (٠-٩, ۰-۹) into Western digits instead of dropping them.
- d400038: Toast timers pause while the pointer is over the toasts or focus is inside them. Under reduced
  motion, Spinner and indeterminate ProgressBar fade slowly in place instead of spinning or sliding
  at near-zero duration (which flickered). Buttons inside fields (NumberField steps, SearchField and
  FileInput clear, PasswordField eye, date and time picker buttons, Combobox chevron) now take
  presses across a full touch target; NumberField's step buttons are 44px wide.
- Updated dependencies [099c4b1]
  - @silsilalabs/messages@1.0.0-beta.11
  - @silsilalabs/tokens@1.0.0-beta.11

## 1.0.0-beta.10

### Minor Changes

- 5cd081a: Table: `virtualRows` draws only the rows in view, so tables with thousands of rows scroll smoothly. The table scrolls inside its own box (`height`, `32rem` by default) with the header kept on top, every row is `rowHeight` tall (52px by default, so keep each cell to one line) and `overscan` rows (8 by default) are drawn above and below the visible ones. It works with grouped rows, selection (select-all and Shift ranges still cover every row), sorting, row actions and resizable columns, and screen readers still hear the full row count and each row's position. On phones, where cards vary in height, the cards are added in batches of 50 as people scroll towards the end. Tables without `virtualRows` are unchanged.

### Patch Changes

- 1636a7f: Props now carry short descriptions in their TypeScript types, so editors show what each prop does. Comments only; no behaviour changes. The same descriptions fill the new usage pages in the showcase.
- @silsilalabs/messages@1.0.0-beta.10
  - @silsilalabs/tokens@1.0.0-beta.10

## 1.0.0-beta.9

### Minor Changes

- bf6c14c: Standard emails for every app in `@silsilalabs/ui/email`. New templates: `ConfirmEmailEmail`, `InviteEmail`, `VerificationCodeEmail`, `PasswordResetEmail`, `PasswordChangedEmail`, `NewSignInEmail`, `ChangeEmailEmail`, `EmailChangedEmail`, `SecurityChangeEmail`, `DeletionScheduledEmail`, `AccountDeletedEmail`, `ReceiptEmail`, `PaymentFailedEmail`, `PlanEmail`, `SummaryEmail`, `DataExportEmail`, `SupportReceivedEmail` and `NewsEmail`, in English and Arabic. `emailSubject()` gives matching subject lines, and `EmailDetails`, `EmailAmounts` and `EmailCallout` help build your own.
  
  All emails, including the existing ones, have a new look: a brand-coloured header band and a dark palette for mail clients that support it. The app name now shows beside `logoSrc`; if your image already includes the name, set `logoType="lockup"` and use the on-dark version.

### Patch Changes

- @silsilalabs/messages@1.0.0-beta.9
  - @silsilalabs/tokens@1.0.0-beta.9

## 1.0.0-beta.8

### Patch Changes

- fb28725: Stepper: on wide screens the line between steps no longer runs across a step's label and description. Each line now starts after the step's text and stops just before the next step's circle, in left-to-right and right-to-left layouts. The line is a separate hidden element (`.sl-stepper__connector`) instead of a pseudo-element, so it also shows in forced-colours mode.
- @silsilalabs/messages@1.0.0-beta.8
  - @silsilalabs/tokens@1.0.0-beta.8

## 1.0.0-beta.7

### Minor Changes

- 97313b9: Email templates per brand, built on React Email. `@silsilalabs/ui/email` adds `SignInCodeEmail`, `SignInLinkEmail`, `WelcomeEmail` and `NotificationEmail`, plus `EmailLayout`, `EmailHeading`, `EmailText`, `EmailButton`, `EmailCode`, `EmailDivider` and `emailTheme()` to build your own. Colours come from the brand tokens; built-in text is in English and Arabic, with Arabic plurals for the code expiry (`EMAIL_MESSAGES`; kept out of the shared catalog so apps that don't send email don't ship it). `@react-email/components` is an optional peer dependency.
- 9763bb2: Link preview (Open Graph) images per brand. `@silsilalabs/ui/og` adds `ogImageSvg()`, a 1200x630 SVG from the brand's tokens and lockup with a title, description and eyebrow, light or dark and left-to-right or right-to-left, plus `OgImage` with the same layout for `ImageResponse` in `next/og`. Each brand also gets a ready-made `og-default.png` in `@silsilalabs/ui/icons/<brand>/`.
- eeaec74: Table: column resizing. Turn it on with `resizableColumns` (or `resizable` on one column) and set starting widths with each column's `width`, `minWidth` and `maxWidth`. People drag a header's edge or focus it and use the arrow keys (Shift for bigger steps, Home and End for the limits, flipped in right-to-left); double-click restores the starting width. `columnWidths` and `onColumnResize` let an app save widths. New message `table.resizeColumn` in English and Arabic.
  
  Fix: a Table with `layout="table"` no longer disappears on screens narrower than 640px; only responsive tables switch to cards there.

### Patch Changes

- Updated dependencies [eeaec74]
  - @silsilalabs/messages@1.0.0-beta.7
  - @silsilalabs/tokens@1.0.0-beta.7

## 1.0.0-beta.6

### Minor Changes

- 1fa7332: Add favicon and web app manifest icon sets for each brand under `@silsilalabs/ui/icons/<brand>/`: an SVG favicon, a 32px PNG, an Apple touch icon, 192px and 512px icons, a maskable 512px icon and a `manifest.json` with the icon entries and theme colour. They are built from the approved marks with `npm run generate`.
- cef68a9: Apps can define their own brand. `defineBrand(name, { light, dark })` checks the name and colours, `ThemeProvider customBrand={brand}` applies it and adds its CSS, `brandCss(brand)` returns that CSS for apps that build it ahead of time, and `brandContrast(brand)` reports the contrast of each text-on-accent pair. All live in `@silsilalabs/ui/brand` and the package root. Also adds `CONTRIBUTING.md` with the contribution steps and the deprecation policy.
- 5ad50d0: Add date and time components:
  
  - `Calendar` and `RangeCalendar` (`@silsilalabs/ui/calendar`): a month grid shown inline, with min and max dates, unavailable days, an error message and an optional second month.
  - `TimePicker` (`@silsilalabs/ui/time-picker`): a time of day typed or stepped by parts, in and out as 24-hour `HH:mm`.
  - `DateTimeField` (`@silsilalabs/ui/date-time-field`): a date and time in one field with a calendar popover, as `YYYY-MM-DDTHH:mm`.
  - `DateRangePicker`'s calendar now shows the days between the start and end in the secondary colour, and calendar days grow to 44px on touch screens.
  - New messages `date.calendar`, `date.time` and `date.dateTime` in English and Arabic.
- e425ccb: Add `@silsilalabs/ui/form-adapter` for react-hook-form, with any resolver such as zod: `useRegisterField` and `registerField` for native-input fields, `useFormField` for value fields such as `Select` and `DatePicker`, and `useCheckboxField` for `Checkbox` and `Switch`. Errors written as message keys show in the current language. `react-hook-form` is an optional peer dependency, needed only for this subpath.
- 57cbfc1: Add `VirtualList` with infinite scroll (`@silsilalabs/ui/virtual-list`), `ReorderableList` for drag and keyboard reordering (`@silsilalabs/ui/reorderable-list`), `PullToRefresh` (`@silsilalabs/ui/pull-to-refresh`) and `Drawer`, which docks beside the content on wide screens and opens as a sheet on narrow ones (`@silsilalabs/ui/drawer`). New messages `action.reorder`, `action.refresh` and `loading.refreshing` in English and Arabic.
- 3e7b123: Add `Tour` (`@silsilalabs/ui/tour`), a product tour of tips that point at parts of the page with Back, Next and Skip. New messages `tour.next`, `tour.done` and `tour.skip` in English and Arabic.
- 26733ec: Add `Rating` and `RatingDisplay` (`@silsilalabs/ui/rating`), `PhoneField` with a country code picker (`@silsilalabs/ui/phone-field`), and `CommandPalette` opened with Cmd+K or Ctrl+K (`@silsilalabs/ui/command-palette`), with English and Arabic messages for each.

### Patch Changes

- Updated dependencies [5ad50d0]
- Updated dependencies [2112979]
- Updated dependencies [57cbfc1]
- Updated dependencies [3e7b123]
- Updated dependencies [26733ec]
  - @silsilalabs/messages@1.0.0-beta.6
  - @silsilalabs/tokens@1.0.0-beta.6

## 1.0.0-beta.5

### Patch Changes

- e5c49fd: Fix review findings on components added in beta.4:
  
  - ChoiceCardGroup, ChoiceCard, ColorInput, ToggleGroup and InlineCombobox now pass native props (`id`, `data-*`, events) to their root element.
  - CopyButton defaults to the full 44px size, and ColorInput's swatch button, ToggleGroup items and InlineCombobox's open button now meet the 44px touch target.
  - InlineCombobox shows `--sl-focus-ring` when its input has keyboard focus.
  - ColorInput starts from the theme's `--sl-primary` when no `value` or `defaultValue` is given, instead of a fixed colour.
  - CopyButton's "Copied" state lasts for the new `--sl-duration-feedback` token (2000ms) unless `resetAfter` is set.
  - Image renders when only `srcSet` is given.
  - ErrorBoundary no longer resets an error thrown in the same update that changed `resetKeys`.
  - CodeInput accepts pasted codes with spaces or dashes, and runs your `onFocus` and `onBlur` alongside its own.
- Updated dependencies [e5c49fd]
  - @silsilalabs/tokens@1.0.0-beta.5
  - @silsilalabs/messages@1.0.0-beta.5

## 1.0.0-beta.4

### Minor Changes

- 9c8daff: New `ChoiceCardGroup` and `ChoiceCard` (`@silsilalabs/ui/choice-card`): whole-card options with a title, description, icon and an end slot for a price or badge, as a radio group (default) or a checkbox group (`selectionMode="multiple"`). New `ColorInput` (`./color-input`): free colour choice with a hex field and a swatch button that opens a saturation/brightness area and a hue slider; `onChange` gets uppercase `#RRGGBB`. Message `input.pickColor` in English and Arabic.
- dd1c05c: New `ContextMenu` (right-click, touch long-press, Shift+F10 or the Menu key; bottom sheet on phone) and `HoverCard` (non-modal preview on hover, focus or long-press, built on react-aria's `PreviewTrigger`). Subpaths `@silsilalabs/ui/context-menu` and `@silsilalabs/ui/hover-card`.
- 98af0ca: tokens.css now follows `prefers-color-scheme` without JavaScript. A page with no `data-theme` on `<html>` (for example before the app's script runs) or with `data-theme="system"` gets the dark neutrals, dark chart series and the brand's dark roles when the OS is dark. Explicit `light`, `dark` and `black` themes are unchanged.
- 0487c24: Density, contrast, forced colours and print. `data-density="compact"` (or `ThemeProvider density="compact"`) tightens spacing and shrinks controls to 36px on fine pointers only, so touch targets stay 44px. `data-contrast="more"` (or `ThemeProvider contrast="more"`, or the OS `prefers-contrast: more`) strengthens muted text, dividers and borders in every theme. Token roles map to system colours in forced-colours mode, and printing uses light colours with no shadows; `sl-no-print` and `sl-print-only` classes control what prints. React Native: `getNativeTheme(brand, mode, density?)` and `nativeDensities`. Existing defaults are unchanged.
- 42afb85: Add two larger display sizes for marketing pages: `type-display-lg` (48/56) and `type-display-xl` (64/72) tokens (also `type.displayLg` / `type.displayXl` in the JS and native tokens), and `Heading size="display-lg" | "display-xl"`. On phones each steps down one size, and Arabic headings keep normal letter spacing.
- a5b4d38: New `AvatarGroup` (overlapping avatars with a "+N"), `NotificationDot` (dot or count on an icon, with a screen-reader label), `Image` (aspect ratio, lazy loading and a fallback when it fails), `ScrollArea` (focusable, named scrolling region with edge shadows) and `ToggleGroup` (toggle buttons in single or multiple mode), each with its own subpath. Messages `a11y.moreAvatars` and `a11y.newNotifications`, with Arabic plural forms.
- 3a29317: New `ErrorBoundary` (`@silsilalabs/ui/error-boundary`): catches render errors below it and shows `ErrorState` with "Try again" (or your `fallback`), with `onError`, `onReset` and `resetKeys`. New server-rendering check in the test suite: every subpath imports in plain Node with no `window` or `document`, and the main components render to a string.
- 98b6124: Locale-aware formatters for English and Arabic: `formatNumber`, `formatPercent`, `formatCurrency` (minor units, the currency's own decimals), `formatDate`, `formatTime`, `formatDateTime`, `formatDateRange`, `formatRelativeTime` ("yesterday", "قبل يومين"), `formatList`, `createFormatter` and `toIntlLocale`, with optional region, Eastern Arabic digits and time zone. They live in `@silsilalabs/messages` so React Native apps can use them. `@silsilalabs/ui` re-exports them from a new `./format` subpath (and the root) with a `useFormatter()` hook bound to the current locale.
- be34ef0: Add token-driven marketing pieces for public sites: `Hero` (eyebrow, display title, description, actions, media, note), `Section` (eyebrow, title, description over any content, as a labelled region), `FeatureGrid` (icon, title and description list in 2 to 4 columns) and `Footer` (brand, link groups in a labelled nav, legal row). Each has its own subpath (`/hero`, `/section`, `/feature-grid`, `/footer`). Adds the `nav.footer` message in English and Arabic.
- 4fcee60: New `CodeInput` (`./code-input`): one-time code or PIN in separate boxes over a single input, so paste, SMS autofill and screen readers work; `kind`, `secret`, `onComplete`. New `Stepper` (`./stepper`) for multi-step forms and onboarding, with `aria-current="step"`, a spoken "Step 2 of 4" and optional going back to completed steps. New `Timeline` (`./timeline`) for event history. Messages `input.codeLabel`, `input.codeHint`, `step.progress`, `step.completed` and `step.current` in English and Arabic.
- ceeb13a: Field additions, all backwards compatible:
  
  - `PasswordField`: `renderToggle` lets an app supply its own show/hide control; `visible`, `defaultVisible`, `onVisibleChange` and `hideToggle` control the state.
  - `Slider`: new `marks` prop (`true` for one tick per `step`, or an array of values with optional labels).
  - New `RangeSlider` (two thumbs, `[start, end]` value) in the `./slider` subpath.
  - New `FileInput` in the `./file-drop` subpath: a compact single-file field that sits in a form row.
  - messages: new `input.noFileChosen` key (English and Arabic).
- 4a7ce26: `Select` takes grouped options: put `{ label, options }` groups in `options` to show labelled sections (for example accounts grouped by type). Groups and plain options can be mixed, empty groups are skipped, and screen readers announce each section by its label. New exports: `SelectItem`, `SelectOptionGroup`, `isSelectOptionGroup` and `flattenSelectItems`. Existing flat `options` work as before.
- 027a897: New `NavLink` (`@silsilalabs/ui/nav-link`): header navigation link with an active state that sets `aria-current`. New `CodeBlock` (`./code-block`): monospace block with a copy button that always reads left to right. New `CopyButton` (`./copy-button`) that copies text and announces "Copied". New `Kbd` (`./kbd`) for keys and shortcuts. Messages: `action.copy`, `action.copied` and `a11y.code` in English and Arabic.
- 18a756f: Table: Shift+click or Shift+Space on a row's checkbox selects (or clears) every row between it and the last row toggled. On by default; turn it off with `rangeSelection={false}`. New `InlineCombobox` (`@silsilalabs/ui/inline-combobox`): a compact combobox that edits one value in place, such as a category inside a Table cell. It reads as text until hovered or focused, filters as you type, commits only when an option is picked, and Escape puts the old value back.
- 65983ad: New build plugin `silsilaLocales()` at `@silsilalabs/ui/vite-plugin` (Vite or Rollup) that drops react-aria's translated strings for locales an app doesn't ship, keeping English and Arabic by default. In a small app with Select, DatePicker, Dialog and Sheet the initial JavaScript went from 178.1 kB to 159.5 kB gzip (583.7 to 523.2 kB raw).
- 7c44476: New `@silsilalabs/ui/hooks` subpath (also exported from the root): `useMediaQuery`, `usePrefersReducedMotion`, `usePrefersDarkScheme`, `useDisclosure`, `useFocusTrap` with `getTabbableElements` (`useToast` stays in `@silsilalabs/ui/toast`). All of them are safe to call during server rendering.

### Patch Changes

- Updated dependencies [9c8daff]
- Updated dependencies [98af0ca]
- Updated dependencies [0487c24]
- Updated dependencies [42afb85]
- Updated dependencies [a5b4d38]
- Updated dependencies [98b6124]
- Updated dependencies [be34ef0]
- Updated dependencies [4fcee60]
- Updated dependencies [ceeb13a]
- Updated dependencies [027a897]
  - @silsilalabs/messages@1.0.0-beta.4
  - @silsilalabs/tokens@1.0.0-beta.4

## 1.0.0-beta.3

### Patch Changes

- 6cab143: Accessibility fixes found by the new axe sweep (every story x brand x light/dark/black x English/Arabic):
  
  - tokens: emit an explicit `[data-theme="light"]` rule, so a light `ThemeProvider target="scoped"` inside a dark or black page gets light neutrals instead of inheriting dark ones (text was failing contrast).
  - `Accordion`, `EmptyState`, `ErrorState`: new optional `headingLevel` prop (default 3, unchanged) so titles fit the page outline.
  - `LoginForm`: new optional `headingLevel` prop (default 2, unchanged); use 1 on a standalone sign-in page.
  - `Table`: the row-actions column header now has visually hidden text instead of an empty cell with `aria-label`.
  - `AppShell`: the skip link is now a bare `<a>` with the hidden-until-focused classes, so it is recognised as a skip link.
- 4ba4721: Khabar's Screen/Play mark is approved, so `Logo` and `AppIcon` now show it for `brand="khabar"` automatically, like the other brands. Apps no longer need `registerLogoAssets('khabar', khabarLogos)`.
- Updated dependencies [6cab143]
  - @silsilalabs/tokens@1.0.0-beta.3
  - @silsilalabs/messages@1.0.0-beta.3

## 1.0.0-beta.2

### Minor Changes

- 1b41e90: Add themed chart components: `LineChart`, `BarChart`, `DonutChart` and `Sparkline` (subpath `@silsilalabs/ui/chart`), driven by `--sl-*` tokens with legends, tooltips, keyboard exploration, screen-reader data tables and RTL mirroring. `tokens.css` now exposes the chart palette as `--sl-chart-1` … `--sl-chart-8` for light, dark and black themes.
- de396f1: Logo files for Sifr, Zewar and Khabar (mark, one-ink mark, light and dark lockups, editable source) join Silsila, Qadr and Sabr in `logos/` and the brand map, so `Logo` and `AppIcon` show the Zewar mark for `brand="zewar"`, and `brand="sifr"` now shows a Sifr wordmark instead of Qadr's. Khabar's mark is a proposal pending approval, so it is not picked automatically: opt in with `registerLogoAssets('khabar', khabarLogos)` from `@silsilalabs/ui/logo-assets/khabar`.
- de396f1: BottomNav items can expose a sheet's open state: set `expanded` (and `controls`, optional `hasPopup` and `triggerRef`) on an item such as "More" to render a button with `aria-expanded`, `aria-haspopup` and, while open, `aria-controls`. Sheet and Dialog accept an `id` to point `aria-controls` at.
- de396f1: New `ButtonLink` (`@silsilalabs/ui/button-link`): a real `<a>` with Button's variants, sizes and icons. `external` opens a new tab safely and announces it with the new `a11y.opensInNewTab` message; `disabled` removes `href`, sets `aria-disabled` and leaves the tab order. `buttonVariants` is now exported.
- de396f1: Table supports grouped rows through a new `groups` prop (`{ id, label, summary?, rows }`): each group renders a header row (`<th scope="rowgroup">` in its own `<tbody>`, or a labelled card group on phone) followed by its rows. Selection and the empty state count rows across groups. `rows` is now optional. The row-actions column header now has visually hidden text instead of an empty cell with an aria-label.

### Patch Changes

- de396f1: New `on-icon` token (`--sl-on-icon`, `on-icon` in `getPalette`, `onIcon` in native palettes) pairs with `icon-bg` and stays legible in light, dark and black themes. AppIcon now colours icon children with it instead of `--sl-on-primary`, which turned dark in dark themes and made icons nearly disappear. Apps that worked around this (for example Khabar's `--khabar-icon-fg`) can drop the override.
- de396f1: Select, Combobox, DatePicker, ActionMenu and Popover now work inside an app's own native `<dialog>` opened with `showModal()`: their option lists and panels render inside the dialog instead of behind it, unclipped and clickable. Popovers also use a new `z-popover` layer (450), above modal dialogs and sheets and below toasts.
- de396f1: AppIcon and Logo load each brand's logo files on demand, so an app only ships its own logo (other brands' SVGs are split into separate chunks that are never requested). While a logo loads, the element keeps its accessible name and reserves its space. New helpers `loadLogoAssets`, `registerLogoAssets` and `getLoadedLogoAssets`, plus `@silsilalabs/ui/logo-loader` and `@silsilalabs/ui/logo-assets/<brand>` subpaths for preloading or synchronous (SSR) use.
- Updated dependencies [de396f1]
- Updated dependencies [f472db5]
- Updated dependencies [de396f1]
- Updated dependencies [de396f1]
  - @silsilalabs/messages@1.0.0-beta.2
  - @silsilalabs/tokens@1.0.0-beta.2

## 1.0.0-beta.1

### Patch Changes

- Switch package publishing to passwordless GitHub Actions OIDC Trusted Publishing with npm provenance and document release verification in package READMEs.
- Updated dependencies
  - @silsilalabs/tokens@1.0.0-beta.1
  - @silsilalabs/messages@1.0.0-beta.1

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

### Patch Changes

- Updated dependencies [6b7ba24]
  - @silsilalabs/tokens@1.0.0-beta.0
  - @silsilalabs/messages@1.0.0-beta.0
