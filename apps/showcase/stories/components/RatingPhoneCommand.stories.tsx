import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarChart3, FilePlus, Home, Settings, Wallet } from 'lucide-react';
import {
  Button,
  CommandPalette,
  Kbd,
  PhoneField,
  Rating,
  RatingDisplay,
  Stack,
  Text,
  type CommandItem,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Rating, Phone & Commands',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '`Rating` lets people give whole stars with a tap or the arrow keys; `RatingDisplay` shows an average such as 4.3 as stars with one spoken summary. `PhoneField` pairs a country code picker, listed by name in the reader\'s language, with the local number, and hands back international form (`+971501234567`); put the countries your users are most likely in first with `preferredCountries`. `CommandPalette` is a search-first list of places and actions that opens with Cmd+K or Ctrl+K; write labels as verbs ("New transaction") and add `keywords` for the words people search with.',
      },
    },
  },
};

export default meta;

function Ratings() {
  const [stars, setStars] = useState(4);
  return (
    <Stack gap="4">
      <Rating label="How was your delivery?" value={stars} onChange={setStars} hint="Tap a star" />
      <Rating label="Small" size="sm" defaultValue={2} />
      <Rating label="Needs an answer" error="Choose a rating to continue" />
      <RatingDisplay value={4.3} count={128} />
      <RatingDisplay value={2.5} size="md" />
    </Stack>
  );
}

export const Ratings_: StoryObj = {
  name: 'Ratings',
  render: () => <Ratings />,
};

function Phones() {
  const [phone, setPhone] = useState('+971501234567');
  return (
    <Stack gap="4" style={{ maxInlineSize: '24rem' }}>
      <PhoneField
        label="Mobile"
        value={phone}
        onChange={setPhone}
        preferredCountries={['AE', 'SA', 'EG']}
        hint="We text a code to this number"
      />
      <Text tone="muted">Value: {phone || '(empty)'}</Text>
      <PhoneField label="Work phone" defaultCountry="EG" />
      <PhoneField label="Emergency contact" error="Enter a full phone number" />
    </Stack>
  );
}

export const PhoneNumbers: StoryObj = {
  render: () => <Phones />,
};

const COMMANDS: CommandItem[] = [
  { id: 'home', label: 'Go to home', icon: Home, group: 'Navigate' },
  { id: 'budgets', label: 'Open budgets', icon: Wallet, group: 'Navigate', keywords: ['money'] },
  { id: 'insights', label: 'Open insights', icon: BarChart3, group: 'Navigate' },
  {
    id: 'new',
    label: 'New transaction',
    description: 'Add income or an expense',
    icon: FilePlus,
    group: 'Create',
    shortcut: ['Ctrl', 'N'],
  },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'App' },
];

function Commands() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<string | null>(null);
  return (
    <Stack gap="3">
      <Text>
        Press <Kbd keys={['Ctrl', 'K']} /> or <Kbd keys={['⌘', 'K']} />, or use the button.
      </Text>
      <Button onClick={() => setOpen(true)}>Open command palette</Button>
      {last && <Text tone="muted">Last command: {last}</Text>}
      <CommandPalette open={open} onOpenChange={setOpen} items={COMMANDS} onAction={setLast} />
    </Stack>
  );
}

export const Commands_: StoryObj = {
  name: 'Command palette',
  render: () => <Commands />,
};
