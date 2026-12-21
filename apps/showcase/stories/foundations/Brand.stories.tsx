import type { Meta, StoryObj } from '@storybook/react-vite';
import { Film, Gem, Wallet } from 'lucide-react';
import { khabarLogos } from '@silsilalabs/ui/logo-assets/khabar';
import {
  AppIcon,
  Divider,
  Heading,
  Inline,
  Logo,
  Stack,
  Text,
  ThemeProvider,
  registerLogoAssets,
} from '@silsilalabs/ui';

// Khabar's mark is a proposal pending approval, so it is opt-in: the showcase
// registers it explicitly to preview it.
registerLogoAssets('khabar', khabarLogos);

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
