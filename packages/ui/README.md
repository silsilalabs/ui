# `@silsilalabs/ui`

Shared React 19 component library, cascade-layered stylesheet, design tokens, and brand assets for Silsila Labs web apps.

## Setup

Import the library stylesheet once at your app entry point and wrap your app in `<ThemeProvider>`:

```tsx
import '@silsilalabs/ui/styles.css';
import { ThemeProvider, Stack, Heading, Text } from '@silsilalabs/ui';

export function App() {
  return (
    <ThemeProvider
      brand="sifr"
      theme="light"
      locale="en"
      messages={{ app: 'Sifr', appFull: 'Sifr Budget Tracker', appAr: 'صفر' }}
    >
      <Stack gap="4" padding="5">
        <Heading level={1}>Overview</Heading>
        <Text tone="muted">Every component reads from semantic tokens and messages.</Text>
      </Stack>
    </ThemeProvider>
  );
}
```

## Subpath exports & tree-shaking

Every component can be imported from the root barrel (`@silsilalabs/ui`) or individually (for example `@silsilalabs/ui/theme-provider`, `@silsilalabs/ui/stack`, `@silsilalabs/ui/text`, `@silsilalabs/ui/icon`, `@silsilalabs/ui/logo`).

Backward-compatible exports from v0.3.0 (`@silsilalabs/ui/tokens.css`, `@silsilalabs/ui/tokens.json`, and `@silsilalabs/ui/logos/*.svg`) continue to work unchanged.

## Cascade layers

Library CSS is declared in `@layer sl.reset, sl.tokens, sl.components;`. Unlayered CSS in your app always overrides library styles cleanly without `!important`.
