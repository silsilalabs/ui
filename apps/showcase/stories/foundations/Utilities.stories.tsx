import type { Meta, StoryObj } from '@storybook/react-vite';
import { Divider, Heading, Inline, Stack, Text, VisuallyHidden } from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Foundations/Divider & Utilities',
  tags: ['autodocs'],
};

export default meta;

export const DividersAndVisuallyHidden: StoryObj = {
  render: () => (
    <Stack gap="5">
      <Stack gap="2">
        <Heading level={2} size="section">
          Horizontal & Labeled Dividers
        </Heading>
        <Text variant="body">Section above the hairline.</Text>
        <Divider spacing="2" />
        <Text variant="body">Section below the hairline.</Text>
        <Divider label="or with your email" spacing="3" />
        <Text variant="caption" tone="muted">
          Logical margins adapt automatically in RTL.
        </Text>
      </Stack>

      <Stack gap="2">
        <Heading level={2} size="section">
          Vertical Divider
        </Heading>
        <Inline gap="3">
          <Text as="span" variant="label">
            AED 1,240.00
          </Text>
          <Divider orientation="vertical" spacing="2" />
          <Text as="span" variant="label" tone="muted">
            12 transactions
          </Text>
          <Divider orientation="vertical" spacing="2" />
          <Text as="span" variant="label" tone="success">
            On track
          </Text>
        </Inline>
      </Stack>

      <Stack gap="2">
        <Heading level={2} size="section">
          VisuallyHidden (Focusable Skip Link)
        </Heading>
        <Text variant="caption" tone="muted">
          Press Tab into the preview area to reveal the focusable skip link.
        </Text>
        <VisuallyHidden focusable>
          <a href="#main-content">Skip to main content</a>
        </VisuallyHidden>
      </Stack>
    </Stack>
  ),
};
