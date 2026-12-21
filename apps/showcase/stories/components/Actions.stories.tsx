import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowRight, Download, Plus, Settings, Trash2 } from 'lucide-react';
import {
  Button,
  ButtonGroup,
  ButtonLink,
  Divider,
  Fab,
  Heading,
  IconButton,
  Inline,
  Stack,
  Text,
} from '@silsilalabs/ui';

const meta: Meta<typeof Button> = {
  title: 'Components/Actions',
  component: Button,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Do:** Use one `primary` button per screen or dialog for the main action. Pair destructive actions with `danger`. **Don’t:** Stack multiple `primary` buttons side by side or omit `label` on `IconButton`.',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'ghost', 'text', 'danger'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
    fullWidth: { control: 'boolean' },
  },
};

export default meta;

export const Playground: StoryObj<typeof Button> = {
  args: {
    variant: 'primary',
    size: 'md',
    loading: false,
    disabled: false,
    fullWidth: false,
    children: 'Save changes',
  },
};

export const AllVariantsAndStates: StoryObj = {
  render: () => (
    <Stack gap="5">
      <Stack gap="2">
        <Heading level={2} size="section">
          Button Variants
        </Heading>
        <Inline gap="3">
          <Button variant="primary" leadingIcon={Plus}>
            Primary
          </Button>
          <Button variant="secondary" leadingIcon={Download}>
            Secondary
          </Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="text" trailingIcon={ArrowRight} flipTrailingIconInRtl>
            Text action
          </Button>
          <Button variant="danger" leadingIcon={Trash2}>
            Delete
          </Button>
        </Inline>
      </Stack>

      <Stack gap="2">
        <Heading level={2} size="section">
          Sizes, Loading & Disabled
        </Heading>
        <Inline gap="3">
          <Button variant="primary" size="sm">
            Small
          </Button>
          <Button variant="primary" size="md">
            Medium
          </Button>
          <Button variant="primary" size="lg">
            Large
          </Button>
          <Button variant="primary" loading>
            Saving…
          </Button>
          <Button variant="secondary" disabled>
            Disabled
          </Button>
        </Inline>
      </Stack>

      <Divider />

      <Stack gap="2">
        <Heading level={2} size="section">
          IconButton, ButtonGroup & Phone FAB
        </Heading>
        <Inline gap="4">
          <IconButton icon={Settings} label="Settings" variant="ghost" />
          <IconButton icon={Plus} label="Add item" variant="primary" />
          <IconButton icon={Trash2} label="Delete" variant="danger" />
          <ButtonGroup attached>
            <Button variant="ghost">Day</Button>
            <Button variant="secondary">Month</Button>
            <Button variant="ghost">Year</Button>
          </ButtonGroup>
          <Fab icon={Plus} label="Quick add" fixed={false} />
          <Fab icon={Plus} ariaLabel="Quick add" fixed={false} />
        </Inline>
        <Text variant="caption" tone="muted">
          Fixed FABs automatically respect env(safe-area-inset-bottom) for Capacitor Android builds.
        </Text>
      </Stack>
    </Stack>
  ),
};

export const ButtonLinks: StoryObj = {
  name: 'ButtonLink (link styled as a button)',
  render: () => (
    <Stack gap="4">
      <Text variant="caption" tone="muted">
        Renders a real &lt;a&gt; for navigation, so it is announced as a link and supports
        open-in-new-tab. Use Button for actions.
      </Text>
      <Inline gap="3" align="center">
        <ButtonLink
          href="#accounts"
          variant="primary"
          trailingIcon={ArrowRight}
          flipTrailingIconInRtl
        >
          View accounts
        </ButtonLink>
        <ButtonLink href="#settings" variant="secondary" leadingIcon={Settings}>
          Settings
        </ButtonLink>
        <ButtonLink href="#help" variant="ghost">
          Help
        </ButtonLink>
        <ButtonLink href="#learn" variant="text">
          Learn more
        </ButtonLink>
        <ButtonLink href="https://silsilalabs.com" external variant="secondary">
          silsilalabs.com
        </ButtonLink>
        <ButtonLink href="#export" disabled>
          Export (disabled)
        </ButtonLink>
      </Inline>
      <Inline gap="3" align="center">
        <ButtonLink href="#sm" size="sm" variant="primary">
          Small
        </ButtonLink>
        <ButtonLink href="#md" size="md" variant="primary">
          Medium
        </ButtonLink>
        <ButtonLink href="#lg" size="lg" variant="primary">
          Large
        </ButtonLink>
        <ButtonLink href="#new" variant="primary" fullWidth leadingIcon={Plus}>
          Full width
        </ButtonLink>
      </Inline>
    </Stack>
  ),
};
