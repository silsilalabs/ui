import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Info,
  ShieldAlert,
} from 'lucide-react';
import { Heading, Icon, Inline, Stack, Text } from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Foundations/Icon',
  tags: ['autodocs'],
};

export default meta;

export const SizesAndTones: StoryObj = {
  render: () => (
    <Stack gap="5">
      <Stack gap="2">
        <Heading level={2} size="section">
          Sizes
        </Heading>
        <Inline gap="4">
          <Icon icon={CheckCircle2} size="xs" tone="primary" />
          <Icon icon={CheckCircle2} size="sm" tone="primary" />
          <Icon icon={CheckCircle2} size="md" tone="primary" />
          <Icon icon={CheckCircle2} size="lg" tone="primary" />
          <Icon icon={CheckCircle2} size="xl" tone="primary" />
        </Inline>
      </Stack>

      <Stack gap="2">
        <Heading level={2} size="section">
          Semantic Tones
        </Heading>
        <Inline gap="4">
          <Icon icon={CheckCircle2} tone="success" label="Success" />
          <Icon icon={AlertTriangle} tone="warning" label="Warning" />
          <Icon icon={ShieldAlert} tone="danger" label="Danger" />
          <Icon icon={Info} tone="info" label="Info" />
        </Inline>
      </Stack>

      <Stack gap="2">
        <Heading level={2} size="section">
          RTL Directional Mirroring (toggle Arabic in toolbar)
        </Heading>
        <Inline gap="3">
          <Text variant="label">Continue</Text>
          <Icon icon={ArrowRight} flipInRtl />
          <Icon icon={ChevronRight} flipInRtl />
        </Inline>
      </Stack>
    </Stack>
  ),
};
