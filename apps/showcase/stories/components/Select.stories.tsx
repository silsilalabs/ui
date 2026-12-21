import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Grid, Select, type SelectItem } from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Select',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Single choice from a list. Pass `{ label, options }` groups in `options` for labelled sections, such as accounts grouped by type. Groups and plain options can be mixed; empty groups are left out.',
      },
    },
  },
};

export default meta;

const ACCOUNTS: SelectItem[] = [
  { value: 'all', label: 'All accounts' },
  {
    label: 'Bank',
    options: [
      { value: 'current', label: 'Current account', description: 'Emirates NBD ·· 4821' },
      { value: 'savings', label: 'Savings' },
    ],
  },
  {
    label: 'Cards',
    options: [
      { value: 'visa', label: 'Visa Platinum' },
      { value: 'amex', label: 'Amex', disabled: true },
    ],
  },
  { label: 'Cash', options: [{ value: 'wallet', label: 'Wallet' }] },
];

function GroupedSelect() {
  const [account, setAccount] = useState<string | null>('savings');
  return (
    <Grid columns="auto-fit" minItemWidth="15rem" gap="4" style={{ maxInlineSize: '46rem' }}>
      <Select
        label="Account"
        options={ACCOUNTS}
        value={account}
        onChange={setAccount}
        hint="Grouped by account type"
      />
      <Select label="Move to" options={ACCOUNTS} placeholder="Choose an account" />
    </Grid>
  );
}

export const GroupedOptions: StoryObj = {
  render: () => <GroupedSelect />,
};
