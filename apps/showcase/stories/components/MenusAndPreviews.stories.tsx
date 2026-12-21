import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Copy, Edit, Trash2 } from 'lucide-react';
import {
  ActionMenu,
  Avatar,
  Button,
  Card,
  ContextMenu,
  Heading,
  HoverCard,
  Inline,
  Link,
  Stack,
  Text,
  type ContextMenuItem,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Menus & Previews',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          '**ContextMenu** opens a menu on right-click, touch long-press, Shift+F10 or the Menu key. On phone it opens as a bottom sheet.',
          '- Use it as a shortcut for power users on rows, cards and canvas items.',
          '- Do offer every action somewhere visible too (an `ActionMenu` on the row). A context menu is invisible until you know it is there.',
          "- Don't put more than about seven items in it, or nest menus.",
          '- Content: verbs first ("Duplicate", "Move to…"), put destructive actions last after a separator, with `tone="danger"`.',
          '',
          '**HoverCard** previews a linked thing (a person, an account, a medicine) on hover, keyboard focus or long-press.',
          '- Do use it only on a trigger that already goes somewhere: the card is a preview, never the only way to see the content.',
          "- Don't use it for short labels (use `Tooltip`) or for actions the user must take (use `Popover`).",
          '- Content: a title, one or two lines of facts and at most one link.',
        ].join('\n'),
      },
    },
  },
};

export default meta;

function ContextMenuDemo() {
  const [last, setLast] = useState('none');
  const items: ContextMenuItem[] = [
    { id: 'edit', label: 'Edit', icon: Edit, shortcut: 'E', onAction: () => setLast('Edit') },
    { id: 'copy', label: 'Duplicate', icon: Copy, onAction: () => setLast('Duplicate') },
    {
      id: 'delete',
      label: 'Delete',
      icon: Trash2,
      tone: 'danger',
      separatorBefore: true,
      onAction: () => setLast('Delete'),
    },
  ];
  return (
    <Stack gap="3" style={{ maxInlineSize: '32rem' }}>
      <Heading level={2} size="section">
        ContextMenu
      </Heading>
      <Text variant="caption" tone="muted">
        Right-click the card, long-press it on touch, or focus the button and press Shift+F10.
      </Text>
      <ContextMenu items={items} label="Transaction actions">
        <Card>
          <Inline gap="3" justify="between" align="center">
            <Stack gap="1">
              <Text weight="semibold">Groceries</Text>
              <Text variant="caption" tone="muted">
                Today, card ending 4021
              </Text>
            </Stack>
            <ActionMenu title="Groceries" items={items} />
          </Inline>
        </Card>
      </ContextMenu>
      <Text variant="label">Last action: {last}</Text>
    </Stack>
  );
}

export const ContextMenuOnACard: StoryObj = {
  name: 'ContextMenu',
  render: () => <ContextMenuDemo />,
};

export const HoverCardPreview: StoryObj = {
  name: 'HoverCard',
  render: () => (
    <Stack gap="3" style={{ maxInlineSize: '32rem' }}>
      <Heading level={2} size="section">
        HoverCard
      </Heading>
      <Text>
        Shared with{' '}
        <HoverCard trigger={<Link href="#people/sara">Sara Khan</Link>} placement="bottom start">
          <Stack gap="2">
            <Inline gap="3" align="center">
              <Avatar name="Sara Khan" />
              <Stack gap="0">
                <Text weight="semibold">Sara Khan</Text>
                <Text variant="caption" tone="muted">
                  Joined the household budget in March
                </Text>
              </Stack>
            </Inline>
            <Link href="#people/sara">View profile</Link>
          </Stack>
        </HoverCard>{' '}
        and one other person.
      </Text>
      <Inline gap="3">
        <HoverCard defaultOpen trigger={<Button variant="secondary">Metformin</Button>}>
          <Stack gap="1">
            <Text weight="semibold">Metformin 500 mg</Text>
            <Text variant="caption" tone="muted">
              Twice a day with food. Next dose at 20:00.
            </Text>
          </Stack>
        </HoverCard>
      </Inline>
    </Stack>
  ),
};
