import type { Meta, StoryObj } from '@storybook/react-vite';
import { Divider, Heading, Inline, Stack, Text } from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Foundations/Typography',
  tags: ['autodocs'],
};

export default meta;

export const TypeScale: StoryObj = {
  render: () => (
    <Stack gap="4">
      <Heading level={1} size="display">
        Display 32 / 36 — Monthly overview
      </Heading>
      <Heading level={2} size="title">
        Title 24 / 30 — Portfolio summary
      </Heading>
      <Heading level={3} size="section">
        Section 18 / 24 — Recent activity
      </Heading>
      <Text variant="body">
        Body 16 / 24 — Shared typography uses Inter with system sans and Arabic fallbacks.
      </Text>
      <Text variant="label" weight="medium">
        Label 14 / 20 — Account balance
      </Text>
      <Text variant="caption" tone="muted">
        Caption 12 / 16 — Updated 2 minutes ago
      </Text>
      <Divider label="Tabular numbers & tones" spacing="3" />
      <Inline gap="5">
        <Text variant="body" weight="semibold" tabular>
          AED 12,480.50
        </Text>
        <Text variant="body" tone="success" weight="semibold" tabular>
          +AED 1,250.00
        </Text>
        <Text variant="body" tone="danger" weight="semibold" tabular>
          -AED 340.25
        </Text>
        <Text variant="body" tone="warning" weight="medium">
          Estimated rate
        </Text>
        <Text variant="body" tone="info" weight="medium">
          Transfer
        </Text>
      </Inline>
    </Stack>
  ),
};
