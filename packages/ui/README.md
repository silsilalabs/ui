# `@silsilalabs/ui`

Shared React 19 component library, cascade-layered stylesheet, design tokens, and brand assets for Silsila Labs web apps.

## Install

```sh
npm install @silsilalabs/ui lucide-react
```

Peer dependencies: `react@^19`, `react-dom@^19`, `lucide-react>=1.0.0`.

## Setup & theming

Import the library stylesheet once at your app entry point and wrap your app in `<ThemeProvider>`:

```tsx
import '@silsilalabs/ui/styles.css';
import { ThemeProvider, Stack, Heading, Text } from '@silsilalabs/ui';

export function App() {
  return (
    <ThemeProvider
      brand="sifr"
      theme="system"
      locale="en"
      messages={{
        app: 'Sifr',
        appFull: 'Sifr Budget Tracker',
        appAr: 'صفر',
        appFullAr: 'صفر لتتبع الميزانية',
      }}
    >
      <Stack gap="4" padding="5">
        <Heading level={1}>Overview</Heading>
        <Text tone="muted">Every component reads from semantic tokens and messages.</Text>
      </Stack>
    </ThemeProvider>
  );
}
```

- Supported brands: `sifr` (alias `qadr`), `zewar`, `khabar`, `sabr`, `neutral`.
- Supported themes: `light`, `dark`, `black` (OLED), `system`.
- Optional `density` (`comfortable`, `compact`) and `contrast` (`more`, `standard`) props set `data-density` and `data-contrast`. Leave `contrast` unset to follow the OS. Print and forced-colours styles come with `styles.css`; mark elements with `sl-no-print` or `sl-print-only`.
- Passing `locale="ar"` sets `dir="rtl"` and configures React Aria `I18nProvider` (`ar-AE`), `Intl` number/date/currency formatting, and Arabic system messages automatically.

## Subpath exports & tree-shaking

Every component can be imported from the root barrel (`@silsilalabs/ui`) or individually for optimal tree-shaking (for example `@silsilalabs/ui/button`, `@silsilalabs/ui/table`, `@silsilalabs/ui/app-shell`, `@silsilalabs/ui/period-picker`).

Backward-compatible v0.3.0 exports (`@silsilalabs/ui/tokens.css`, `@silsilalabs/ui/tokens.json`, and `@silsilalabs/ui/logos/*.svg`) continue to work unchanged.

## Formatting

`useFormatter()` (from `@silsilalabs/ui/format` or the root) returns number, percent, currency, date, time, date range, relative time and list formatters bound to the current `ThemeProvider` locale. The plain functions (`formatCurrency`, `formatRelativeTime`, …) are re-exported too. See [`@silsilalabs/messages`](../messages/README.md#formatting-numbers-money-dates-and-relative-time).

```tsx
const format = useFormatter({ timeZone: 'Asia/Dubai' });
<Text>{format.relativeTime(transaction.updatedAt)}</Text>;
## Hooks

`@silsilalabs/ui/hooks` (also exported from the root) holds small hooks that are safe to call during server rendering:

- `useMediaQuery(query, { defaultValue })` follows a CSS media query. `usePrefersReducedMotion()` and `usePrefersDarkScheme()` are shortcuts.
- `useDisclosure({ defaultOpen, isOpen, onOpenChange })` returns `isOpen`, `open`, `close`, `toggle`, plus `triggerProps` / `contentProps` that wire `aria-expanded` and `aria-controls`.
- `useFocusTrap({ enabled, onEscape })` returns a ref that keeps Tab inside a custom overlay and gives focus back when it closes. Dialog, Sheet and Popover already trap focus through react-aria; use this only for overlays you build yourself.
- `useToast()` stays in `@silsilalabs/ui/toast` (it needs `<ToastProvider>`), so this subpath carries no component code.

```tsx
import { useDisclosure, useMediaQuery } from '@silsilalabs/ui/hooks';

const isPhone = useMediaQuery('(max-width: 639px)');
const filters = useDisclosure();
<Sheet open={filters.isOpen} onOpenChange={filters.setOpen} title="Filters">…</Sheet>;
```

## Forms with react-hook-form and zod

`@silsilalabs/ui/form-adapter` connects [react-hook-form](https://react-hook-form.com) to the fields. Install `react-hook-form` (an optional peer dependency) and, for schemas, `zod` with `@hookform/resolvers`.

```tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button, Select, TextField } from '@silsilalabs/ui';
import { useFormField, useRegisterField } from '@silsilalabs/ui/form-adapter';

const schema = z.object({
  email: z.string().min(1, 'validation.required').email('validation.invalidEmail'),
  account: z.string().min(1, 'validation.required'),
});

function AddAccount() {
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { email: '', account: '' } });
  const field = useRegisterField(form);
  const account = useFormField({ control: form.control, name: 'account' });
  return (
    <form onSubmit={form.handleSubmit(save)} noValidate>
      <TextField label="Email" {...field('email')} />
      <Select label="Account" options={accounts} {...account} />
      <Button type="submit">Save</Button>
    </form>
  );
}
```

- `useRegisterField(form)(name)` (or `registerField(form, name)`) is for fields built on a native input: `TextField`, `TextArea`, `PasswordField`, `MoneyField`, `SearchField`.
- `useFormField({ control, name })` is for fields that hand back a value: `Select`, `Combobox`, `DatePicker`, `TimePicker`, `DateTimeField`, `PhoneField`, `Rating`, `ColorInput`, `Slider`.
- `useCheckboxField({ control, name })` is for `Checkbox` and `Switch`.
- Write schema messages as message keys (`'validation.required'`, `'validation.invalidEmail'`, or your own keys added with `messages.extend`) and they show in the current language. Any other text shows as written.

## Charts

`@silsilalabs/ui/chart` exports `LineChart`, `BarChart`, `DonutChart` and `Sparkline`: dependency-free SVG charts driven by `--sl-*` tokens.

```tsx
import { DonutChart, LineChart, Sparkline } from '@silsilalabs/ui/chart';

<LineChart
  label="Net worth, last 6 months"
  title="Net worth"
  categories={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
  series={[{ id: 'net', label: 'Net worth', data: [182400, 186900, 185200, 191300, 198750, 204100] }]}
  formatValue={(v) => aed.format(v)}
/>;
```

- One series uses the brand `--sl-primary`. Several series or slices take `--sl-chart-1` … `--sl-chart-8` in fixed order (`chartColor(i)`); pass `color` to pin a colour to an entity so filtering never repaints it. Past eight, fold the rest into an "Other" entry.
- Every chart has a legend for 2+ series, a hover/touch tooltip, arrow-key exploration with a polite live announcement, and a visually hidden data table captioned by `label`.
- Time axes mirror in RTL; numbers format with the active locale unless you pass `formatValue`.
- Markers and slice gaps use `--sl-chart-surface` (defaults to `--sl-surface`); set it when a chart sits on another surface.

## Smaller app bundles

react-aria ships translated strings for 34 locales, and an app's bundler includes all of them. Silsila apps use English and Arabic, so add the library's build plugin to drop the rest (about 19 kB gzip in a small app using Select, DatePicker, Dialog and Sheet; more in larger apps):

```js
// vite.config.js
import react from '@vitejs/plugin-react';
import { silsilaLocales } from '@silsilalabs/ui/vite-plugin';

export default { plugins: [react(), silsilaLocales()] };
```

Pass `silsilaLocales({ languages: ['en', 'ar', 'fr'] })` to keep others. en-US always stays, because react-aria falls back to it. The plugin also works with Rollup.

## Cascade layers

Library CSS lives in `@layer sl.reset, sl.tokens, sl.components;`. Unlayered CSS in your app always wins over library styles cleanly without `!important`.

## Favicons and app icons

`@silsilalabs/ui/icons/<brand>/` holds ready-made icons for each brand (`silsila`, `sifr`, `qadr`, `zewar`, `khabar`, `sabr`), built from the approved marks in `logos/`:

| File | Use |
| --- | --- |
| `favicon.svg` | Browser tab icon in modern browsers |
| `favicon-32.png` | Tab icon for browsers without SVG favicons |
| `apple-touch-icon.png` | iPhone and iPad home screen (180px, square; iOS rounds the corners) |
| `icon-192.png`, `icon-512.png` | Web app manifest, `purpose: "any"` |
| `icon-maskable-512.png` | Web app manifest, `purpose: "maskable"`, glyph inside the safe zone |
| `manifest.json` | The `icons` entries, `theme_color` and `background_color` to copy into `site.webmanifest` |

Copy the folder for your brand into the app's `public/` directory, then:

```html
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
```

`npm run generate` rebuilds them when a mark changes, and `npm run check` fails if they are out of date.
## Link preview (Open Graph) images

Every brand has a ready-made 1200x630 `og-default.png` in `@silsilalabs/ui/icons/<brand>/` for pages without their own preview.

For a preview per page, `@silsilalabs/ui/og` builds one from the brand tokens and lockup:

```ts
import { ogImageSvg } from '@silsilalabs/ui/og';
import { Resvg } from '@resvg/resvg-js';

const svg = ogImageSvg({
  brand: 'sifr',
  title: 'Plan the month together',
  description: 'Shared budgets and goals.',
  eyebrow: 'Guide',
  theme: 'light', // or 'dark'
  dir: 'ltr', // 'rtl' for Arabic
});
const png = new Resvg(svg, { font: { fontFiles: ['./Inter-Bold.ttf'] } }).render().asPng();
```

In Next.js, `OgImage` returns the same layout for `ImageResponse`:

```tsx
import { ImageResponse } from 'next/og';
import { OG_IMAGE_SIZE, OgImage } from '@silsilalabs/ui/og';

export default function Image() {
  return new ImageResponse(OgImage({ brand: 'khabar', title: 'New episodes tonight' }), OG_IMAGE_SIZE);
}
```

Load the brand font in whichever renderer you use; the SVG asks for the UI font stack.

## Email templates

`@silsilalabs/ui/email` has email templates per brand, built on [React Email](https://react.email). Install `@react-email/components` (an optional peer dependency), then render on the server and send the HTML with your mail provider:

```tsx
import { render } from '@react-email/components';
import { SignInCodeEmail, emailSubject } from '@silsilalabs/ui/email';

const html = await render(<SignInCodeEmail brand="sifr" code="482913" minutes={10} />);
const subject = emailSubject('signInCode', { brand: 'sifr' });
const text = await render(<SignInCodeEmail brand="sifr" code="482913" minutes={10} />, {
  plainText: true,
});
```

| When | Template |
| --- | --- |
| Sign-up | `ConfirmEmailEmail`, `WelcomeEmail`, `InviteEmail` |
| Sign-in | `SignInCodeEmail`, `SignInLinkEmail`, `VerificationCodeEmail` (second step, or before a sensitive change) |
| Passwords | `PasswordResetEmail`, `PasswordChangedEmail` |
| Security notices | `NewSignInEmail`, `EmailChangedEmail` (to the old address), `SecurityChangeEmail` (phone, two-step verification, sign-in methods) |
| Account changes | `ChangeEmailEmail` (to the new address), `DeletionScheduledEmail`, `AccountDeletedEmail` |
| Billing | `ReceiptEmail`, `PaymentFailedEmail`, `PlanEmail` (trial ending, renewing, cancelled) |
| Product | `NotificationEmail`, `SummaryEmail`, `DataExportEmail`, `SupportReceivedEmail`, `NewsEmail` |

Build your own with `EmailLayout`, `EmailHeading`, `EmailText`, `EmailButton`, `EmailCode`, `EmailDetails`, `EmailAmounts`, `EmailCallout` and `EmailDivider`.

Every template takes `brand`, `locale` (`en` or `ar`, which also sets right to left), `appName`, `logoSrc`, `supportEmail`, `unsubscribeUrl` and `footerNote`. Mail clients don't show SVG, so pass `logoSrc` with a hosted PNG such as the brand's `icon-192.png`; without one the header shows only the app name. Dates, amounts, devices and places come in already formatted.

The templates only draw the email. Spotting a new device or location, and sending, are up to your server. Placeholders such as Supabase's `{{ .ConfirmationURL }}` and `{{ .Token }}` pass through `render()` unchanged, so you can render a template once and save it as an auth email template.

## Your own brand

Built-in brands are `sifr` (alias `qadr`), `zewar`, `khabar` and `sabr`. An app or a client project can add its own with `defineBrand`, without a release of this library. A brand sets only the accent roles; surfaces, text, status colours, spacing and motion stay shared, so every component works unchanged.

```tsx
import { ThemeProvider } from '@silsilalabs/ui';
import { brandContrast, defineBrand } from '@silsilalabs/ui/brand';

export const tawfir = defineBrand('tawfir', {
  light: { primary: '#1F5C4A', onPrimary: '#FDF8F0', secondary: '#DCEFE8', onSecondary: '#173F33' },
  dark: { primary: '#8FD6BF', onPrimary: '#0B2A22', secondary: '#1D3B33', onSecondary: '#D6F3EA' },
});

<ThemeProvider customBrand={tawfir} theme="system">
  <App />
</ThemeProvider>;
```

- `defineBrand(name, { light, dark })` checks the name (lower case letters, digits and hyphens, not a built-in name) and that every colour is hex. `dark` is used for both the dark and black themes. `iconBg` and `onIcon` are optional and default to `primary` and `onPrimary`.
- `ThemeProvider customBrand={brand}` sets `data-brand` to the brand's name and adds its CSS to the page. `useTheme().customBrand` gives the name.
- `brandCss(brand)` returns the same CSS as a string, in the `sl.tokens` layer with light, dark, black, follow-the-system and print rules, for apps that build their CSS ahead of time or render on the server.
- `brandContrast(brand)` returns the contrast of each text-on-accent pair. Check it in a test so a brand that is hard to read fails early:

  ```ts
  expect(brandContrast(tawfir).every((result) => result.passes)).toBe(true);
  ```

React Native apps keep using `getNativeTheme('neutral', mode)` from `@silsilalabs/tokens/native` and set the four accent colours on top of it.

## Extending components

Apps never copy library source. Extend `@silsilalabs/ui` using three supported patterns:

1. **Theme (domain tokens)**: Define namespaced custom properties in your app's theme CSS built on library roles:

   ```css
   :root {
     --sifr-income: var(--sl-success-fg);
     --sifr-expense: var(--sl-danger-fg);
     --sifr-transfer: var(--sl-info-fg);
   }
   ```

2. **Wrap (domain child components)**: Compose a library primitive and forward `className` and native props:

   ```tsx
   import { Amount, ListItem, type ListItemProps } from '@silsilalabs/ui';

   export interface TransactionRowProps
     extends Omit<ListItemProps, 'title' | 'subtitle' | 'trailing'> {
     readonly merchant: string;
     readonly category: string;
     readonly amountMinor: number;
     readonly kind: 'income' | 'expense';
   }

   export function TransactionRow({
     merchant,
     category,
     amountMinor,
     kind,
     className,
     ...rest
   }: TransactionRowProps) {
     return (
       <ListItem
         className={className}
         title={merchant}
         subtitle={category}
         trailing={<Amount value={amountMinor} tone={kind} size="sm" />}
         {...rest}
       />
     );
   }
   ```

3. **Slots**: Use named props such as `leading`, `trailing`, `actions`, `footer`, and `googleSlot` (`Panel`, `ListItem`, `TopBar`, `Dialog`, `Sheet`, `LoginForm`) to inject domain content without forking components.

## How to add a component

1. **Design tokens & messages first**: Never hard-code hex colours, durations, sizes, or user-facing strings. Add any new token to `packages/tokens/tokens.json` (`npm run generate`) and any new English + Arabic message key to `packages/messages/src/en.ts` and `ar.ts`.
2. **Create the component** in `packages/ui/src/components/<Name>.tsx`:
   - Use `forwardRef`, set `displayName`, accept `className` and native props, and support `exactOptionalPropertyTypes`.
   - Build interactive primitives (menus, dialogs, selects, date pickers, disclosures) on `react-aria-components`.
   - Use `variants()` / `cx()` from `src/lib/variants.ts` with `sl-` prefixed classes.
3. **Add layered CSS** in `packages/ui/src/styles/` inside `@layer sl.components { ... }` using logical CSS properties (`inline-size`, `padding-inline`, `inset-inline-start`), `--sl-*` variables, 44px touch targets, visible `--sl-focus-ring`, and reduced-motion guards.
4. **Wire exports**: Export the component and types from `packages/ui/src/index.ts`, add an entry in `packages/ui/vite.config.ts`, and add a subpath export in `packages/ui/package.json`.
5. **Test & document**:
   - Add Vitest + React Testing Library + `axe-core` tests in `packages/ui/test/`.
   - Add a Storybook story in `apps/showcase/stories/` covering variants, states, RTL, and dark mode.
   - Run `npm run format && npm run check && npm run build:showcase && npm run test:visual`.
   - Add a changeset via `npm run changeset`.

## Releases & provenance

Published to npm via passwordless GitHub Actions OIDC Trusted Publishing with npm provenance attestations from [`silsilalabs/ui`](https://github.com/silsilalabs/ui). Consumer apps receive updates automatically through weekly Dependabot PRs.
