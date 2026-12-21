import type { Meta, StoryObj } from '@storybook/react-vite';
import { Film, Gem, Wallet } from 'lucide-react';
import {
  AppIcon,
  Badge,
  brandContrast,
  Button,
  defineBrand,
  Divider,
  Heading,
  Inline,
  Logo,
  Stack,
  Text,
  ThemeProvider,
} from '@silsilalabs/ui';
import { OG_BRANDS, ogImageSvg } from '@silsilalabs/ui/og';

const meta: Meta = {
  title: 'Foundations/Brand',
  tags: ['autodocs'],
};

export default meta;

export const LogosAndAppIcons: StoryObj = {
  render: () => (
    <Stack gap="5">
      <Stack gap="3">
        <Heading level={2} size="section">
          Approved Lockups (auto-adapt in dark mode)
        </Heading>
        <Inline gap="6">
          <Logo brand="silsila" variant="lockup" size="lg" clearSpace />
          <Logo brand="sifr" variant="lockup" size="lg" clearSpace />
          <Logo brand="sabr" variant="lockup" size="lg" clearSpace />
          <Logo brand="zewar" variant="lockup" size="lg" clearSpace />
          <Logo brand="khabar" variant="lockup" size="lg" clearSpace />
        </Inline>
      </Stack>

      <Divider />

      <Stack gap="3">
        <Heading level={2} size="section">
          Marks & AppIcon Tiles
        </Heading>
        <Inline gap="4">
          <AppIcon brand="silsila" size="lg" />
          <AppIcon brand="sifr" size="lg" />
          <AppIcon brand="sabr" size="lg" />
          <AppIcon brand="zewar" size="lg" />
          <AppIcon brand="khabar" size="lg" />
        </Inline>
      </Stack>

      <Divider label="Icon-built AppIcons in every theme" />

      <Text variant="caption" tone="muted">
        Icons on an AppIcon use --sl-on-icon, which pairs with the tile colour and stays legible in
        light, dark and black themes.
      </Text>
      <Inline gap="4">
        {(['light', 'dark', 'black'] as const).map((theme) => (
          <ThemeProvider
            key={theme}
            theme={theme}
            target="scoped"
            style={{
              padding: 'var(--sl-space-3)',
              borderRadius: 'var(--sl-radius-card)',
              background: 'var(--sl-canvas)',
            }}
          >
            <Inline gap="2" align="center">
              <AppIcon brand="sifr" size="md" label={`Sifr, ${theme}`}>
                <Wallet size={20} aria-hidden />
              </AppIcon>
              <AppIcon brand="zewar" size="md" label={`Zewar, ${theme}`}>
                <Gem size={20} aria-hidden />
              </AppIcon>
              <AppIcon brand="khabar" size="md" label={`Khabar, ${theme}`}>
                <Film size={20} aria-hidden />
              </AppIcon>
              <AppIcon brand="neutral" size="md" label={`Neutral, ${theme}`}>
                <Film size={20} aria-hidden />
              </AppIcon>
            </Inline>
          </ThemeProvider>
        ))}
      </Inline>

      <Divider label="Scoped brand comparison" />

      <Inline gap="3">
        {(['sifr', 'zewar', 'khabar', 'sabr'] as const).map((brand) => (
          <ThemeProvider
            key={brand}
            brand={brand}
            theme="light"
            target="scoped"
            style={{
              padding: 'var(--sl-space-4)',
              borderRadius: 'var(--sl-radius-card)',
              border: '1px solid var(--sl-line)',
            }}
          >
            <Stack gap="2">
              <Text variant="label" weight="semibold" tone="primary">
                {brand}
              </Text>
              <Text variant="caption" tone="muted">
                Scoped token preview
              </Text>
            </Stack>
          </ThemeProvider>
        ))}
      </Inline>
    </Stack>
  ),
};

const tawfir = defineBrand('tawfir', {
  light: { primary: '#1F5C4A', onPrimary: '#FDF8F0', secondary: '#DCEFE8', onSecondary: '#173F33' },
  dark: { primary: '#8FD6BF', onPrimary: '#0B2A22', secondary: '#1D3B33', onSecondary: '#D6F3EA' },
});

export const YourOwnBrand: StoryObj = {
  parameters: {
    docs: {
      description: {
        story:
          'An app can add a brand of its own with `defineBrand` and `ThemeProvider customBrand`, without a library release. Only the accent roles change; everything else stays shared. `brandContrast` lists the contrast of each text-on-accent pair.',
      },
    },
  },
  render: () => (
    <Stack gap="4">
      {(['light', 'dark'] as const).map((mode) => (
        <ThemeProvider key={mode} customBrand={tawfir} theme={mode} target="scoped">
          <div
            style={{
              padding: 'var(--sl-space-4)',
              background: 'var(--sl-canvas)',
              borderRadius: 'var(--sl-radius-card)',
            }}
          >
            <Inline gap="2">
              <Button>Save</Button>
              <Button variant="secondary">Cancel</Button>
              <Badge>New</Badge>
            </Inline>
          </div>
        </ThemeProvider>
      ))}
      <Text tone="muted">
        {brandContrast(tawfir)
          .map((result) => `${result.mode} ${result.pair}: ${result.ratio}:1`)
          .join(' · ')}
      </Text>
    </Stack>
  ),
};

const ICON_BRANDS = ['silsila', 'sifr', 'zewar', 'khabar', 'sabr'] as const;
const iconUrls = import.meta.glob(
  '../../../../packages/ui/icons/*/{icon-192,icon-maskable-512}.png',
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
) as Record<string, string>;
const iconUrl = (brand: string, file: string) =>
  iconUrls[`../../../../packages/ui/icons/${brand}/${file}.png`];

export const FaviconsAndAppIcons: StoryObj = {
  parameters: {
    docs: {
      description: {
        story:
          'Ready-made favicon and web app manifest icons for each brand, from `@silsilalabs/ui/icons/<brand>/`. The maskable icon keeps the glyph inside the safe zone, so launchers that crop to a circle show all of it.',
      },
    },
  },
  render: () => (
    <Inline gap="5">
      {ICON_BRANDS.map((brand) => (
        <Stack key={brand} gap="2">
          <Inline gap="2">
            <img
              src={iconUrl(brand, 'icon-192')}
              width={64}
              height={64}
              alt={`${brand} app icon`}
            />
            <img
              src={iconUrl(brand, 'icon-maskable-512')}
              width={64}
              height={64}
              alt={`${brand} maskable icon, cropped to a circle`}
              style={{ borderRadius: '50%' }}
            />
          </Inline>
          <Text tone="muted">{brand}</Text>
        </Stack>
      ))}
    </Inline>
  ),
};

const ogDataUri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

export const LinkPreviewImages: StoryObj = {
  parameters: {
    docs: {
      description: {
        story:
          'Open Graph images for link previews, from `@silsilalabs/ui/og`. `ogImageSvg({ brand, title, description, eyebrow, theme, dir })` returns a 1200x630 SVG to turn into a PNG on the server; `OgImage` gives the same layout for `ImageResponse` in `next/og`. Each brand also has a ready-made `og-default.png` in `@silsilalabs/ui/icons/<brand>/` for pages without their own.',
      },
    },
  },
  render: () => (
    <Stack gap="5">
      {OG_BRANDS.map((brand, i) => (
        <img
          key={brand}
          src={ogDataUri(
            ogImageSvg(
              i % 2 === 0
                ? {
                    brand,
                    title: 'Plan the month together',
                    description: 'Shared budgets and goals, in English and Arabic.',
                    eyebrow: 'Guide',
                  }
                : {
                    brand,
                    theme: 'dark',
                    dir: 'rtl',
                    title: 'خطط للشهر معا',
                    description: 'ميزانيات وأهداف مشتركة',
                  },
            ),
          )}
          width={600}
          height={315}
          alt={`${brand} link preview image`}
          style={{ maxInlineSize: '100%', blockSize: 'auto' }}
        />
      ))}
    </Stack>
  ),
};
