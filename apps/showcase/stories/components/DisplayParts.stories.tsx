import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { AlignCenter, AlignLeft, AlignRight, Bell, LayoutGrid, List, Mail } from 'lucide-react';
import {
  AvatarGroup,
  IconButton,
  Image,
  Inline,
  NotificationDot,
  ScrollArea,
  Stack,
  Text,
  ToggleGroup,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Display Parts',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '`AvatarGroup` overlaps people with a "+N" for the rest. `NotificationDot` puts a dot or a count on an icon; also say the count in the control\'s own name when it gets focus. `Image` keeps its aspect ratio while loading and shows a fallback if it fails; always write `alt`, or `""` for decoration. `ScrollArea` is a focusable, named scrolling region with shadows that show there is more. `ToggleGroup` keeps buttons pressed for view options or formatting; use `SegmentedControl` to switch views of the same content.',
      },
    },
  },
};

export default meta;

const HOUSEHOLD = [
  { name: 'Danish Ali' },
  { name: 'Arwa Mahmoud' },
  { name: 'Sam Rivera' },
  { name: 'Lee Chen' },
  { name: 'Noor Haddad' },
];

export const PeopleAndAlerts: StoryObj = {
  render: () => (
    <Stack gap="4">
      <AvatarGroup label="Household members" people={HOUSEHOLD} max={3} />
      <Inline gap="3" align="center">
        <NotificationDot count={3}>
          <IconButton icon={Bell} label="Notifications, 3 new" variant="secondary" />
        </NotificationDot>
        <NotificationDot count={120}>
          <IconButton icon={Mail} label="Messages, 99+ new" variant="secondary" />
        </NotificationDot>
        <NotificationDot label="New activity">
          <Text>Activity</Text>
        </NotificationDot>
      </Inline>
    </Stack>
  ),
};

export const ImagesAndScrolling: StoryObj = {
  render: () => (
    <Inline gap="4" align="start" wrap>
      <div style={{ inlineSize: '14rem' }}>
        <Image alt="" ratio="4 / 3" />
      </div>
      <div style={{ inlineSize: '14rem' }}>
        <Image alt="Product photo that failed to load" src="/does-not-exist.png" ratio={1} />
      </div>
      <ScrollArea
        aria-label="Recent transactions"
        maxSize="10rem"
        style={{
          inlineSize: '16rem',
          border: '1px solid var(--sl-line)',
          borderRadius: 'var(--sl-radius-card)',
        }}
      >
        <Stack gap="2" style={{ padding: 'var(--sl-space-3)' }}>
          {['Carrefour', 'Talabat', 'RTA', 'ENOC', 'DEWA', 'Spinneys', 'Noon', 'Careem'].map(
            (payee) => (
              <Text key={payee}>{payee}</Text>
            ),
          )}
        </Stack>
      </ScrollArea>
    </Inline>
  ),
};

function Toggles() {
  const [view, setView] = useState<string[]>(['grid']);
  return (
    <Stack gap="3">
      <ToggleGroup
        aria-label="View"
        value={view}
        onChange={setView}
        disallowEmptySelection
        items={[
          { id: 'grid', label: 'Grid', icon: LayoutGrid },
          { id: 'list', label: 'List', icon: List },
        ]}
      />
      <ToggleGroup
        aria-label="Alignment"
        size="sm"
        defaultValue={['start']}
        items={[
          { id: 'start', label: 'Align start', icon: AlignLeft, iconOnly: true },
          { id: 'center', label: 'Align centre', icon: AlignCenter, iconOnly: true },
          { id: 'end', label: 'Align end', icon: AlignRight, iconOnly: true },
        ]}
      />
    </Stack>
  );
}

export const ToggleButtons: StoryObj = {
  render: () => <Toggles />,
};
