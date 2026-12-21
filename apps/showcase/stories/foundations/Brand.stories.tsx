import type { Meta, StoryObj } from '@storybook/react-vite';
import { Film, Gem, Wallet } from 'lucide-react';
import {
  AppIcon,
  Divider,
  Heading,
  Inline,
  Logo,
  Stack,
  Text,
  ThemeProvider,
} from '@silsilalabs/ui';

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
