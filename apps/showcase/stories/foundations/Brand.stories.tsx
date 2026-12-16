import type { Meta, StoryObj } from '@storybook/react-vite';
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
          <AppIcon brand="zewar" size="lg" label="Zewar">
            <Text as="span" variant="label" weight="bold" tone="inherit">
              Z
            </Text>
          </AppIcon>
          <AppIcon brand="khabar" size="lg" label="Khabar">
            <Text as="span" variant="label" weight="bold" tone="inherit">
              K
            </Text>
          </AppIcon>
        </Inline>
      </Stack>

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
