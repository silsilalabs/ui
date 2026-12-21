import { useState } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { Select, flattenSelectItems, type SelectItem } from '../src/index.js';

const accounts: SelectItem[] = [
  { value: 'all', label: 'All accounts' },
  {
    label: 'Bank',
    options: [
      { value: 'current', label: 'Current account' },
      { value: 'savings', label: 'Savings' },
    ],
  },
  { label: 'Cards', id: 'cards', options: [{ value: 'visa', label: 'Visa' }] },
  { label: 'Empty', options: [] },
];

function Harness() {
  const [value, setValue] = useState<string | null>('savings');
  return (
    <>
      <Select label="Account" options={accounts} value={value} onChange={setValue} name="account" />
      <p>Picked: {value}</p>
    </>
  );
}

describe('Select option groups', () => {
  it('shows labelled sections, skips empty ones, and selects grouped options', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const trigger = screen.getByRole('button', { name: /Account/ });
    expect(trigger).toHaveTextContent('Savings');

    await user.click(trigger);
    const listbox = await screen.findByRole('listbox');
    const groups = within(listbox).getAllByRole('group');
    expect(groups).toHaveLength(2);
    expect(groups[0]).toHaveAccessibleName('Bank');
    expect(groups[1]).toHaveAccessibleName('Cards');
    expect(within(groups[0]!).getAllByRole('option')).toHaveLength(2);
    expect(within(listbox).queryByText('Empty')).toBeNull();
    expect(within(listbox).getAllByRole('option')).toHaveLength(4);

    const results = await axe.run(listbox, { rules: { 'color-contrast': { enabled: false } } });
    expect(results.violations).toEqual([]);

    await user.click(within(groups[1]!).getByRole('option', { name: 'Visa' }));
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    expect(screen.getByText('Picked: visa')).toBeInTheDocument();
  });

  it('moves through sections with the keyboard', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    screen.getByRole('button', { name: /Account/ }).focus();
    await user.keyboard('{ArrowDown}');
    const listbox = await screen.findByRole('listbox');
    // Opens on the selected option, then arrows cross into the next section.
    await waitFor(() =>
      expect(document.activeElement).toBe(within(listbox).getByRole('option', { name: 'Savings' })),
    );
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(within(listbox).getByRole('option', { name: 'Visa' }));
  });

  it('flattens grouped items', () => {
    expect(flattenSelectItems(accounts).map((o) => o.value)).toEqual([
      'all',
      'current',
      'savings',
      'visa',
    ]);
  });
});
