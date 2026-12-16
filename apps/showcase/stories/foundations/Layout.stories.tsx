import type { Meta, StoryObj } from '@storybook/react-vite';
import { Grid, Heading, Inline, Stack, Text } from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Foundations/Layout',
  tags: ['autodocs'],
};

export default meta;

function DemoBox({ label }: { readonly label: string }) {
  return (
    <div
      style={{
        padding: 'var(--sl-space-3) var(--sl-space-4)',
        background: 'var(--sl-surface)',
        border: '1px solid var(--sl-line)',
        borderRadius: 'var(--sl-radius-control)',
      }}
    >
      <Text variant="label">{label}</Text>
    </div>
  );
}

export const StackExample: StoryObj = {
  render: () => (
    <Stack gap="4" padding="4">
      <Heading level={2} size="section">
        Vertical Stack
      </Heading>
      <Stack gap="3">
        <DemoBox label="Item 1" />
        <DemoBox label="Item 2" />
        <DemoBox label="Item 3" />
      </Stack>
    </Stack>
  ),
};

export const InlineExample: StoryObj = {
  render: () => (
    <Stack gap="4" padding="4">
      <Heading level={2} size="section">
        Horizontal Inline
      </Heading>
      <Inline gap="3" justify="between">
        <DemoBox label="Start" />
        <DemoBox label="Middle" />
        <DemoBox label="End" />
      </Inline>
    </Stack>
  ),
};

export const ResponsiveGrid: StoryObj = {
  render: () => (
    <Stack gap="4" padding="4">
      <Heading level={2} size="section">
        Responsive Auto-Fit Grid
      </Heading>
      <Grid columns="auto-fit" minItemWidth="12rem" gap="4">
        <DemoBox label="Card A" />
        <DemoBox label="Card B" />
        <DemoBox label="Card C" />
        <DemoBox label="Card D" />
      </Grid>
    </Stack>
  ),
};
