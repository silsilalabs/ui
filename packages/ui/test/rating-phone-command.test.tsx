import { createRef, useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { FilePlus, Home } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import {
  CommandPalette,
  MessagesProvider,
  PhoneField,
  Rating,
  RatingDisplay,
  type CommandItem,
} from '../src/index.js';

async function expectNoAxeViolations(container: Element) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations).toEqual([]);
}

describe('Rating', () => {
  it('is a radio group of stars that sets with a click or the arrow keys', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <Rating ref={ref} label="How was it?" onChange={onChange} data-testid="rating" />,
    );
    const group = screen.getByRole('radiogroup', { name: 'How was it?' });
    expect(ref.current).toBe(group);
    expect(group).toHaveAttribute('data-testid', 'rating');
    expect(within(group).getAllByRole('radio')).toHaveLength(5);
    await user.click(screen.getByRole('radio', { name: '4 stars out of 5' }));
    expect(onChange).toHaveBeenLastCalledWith(4);
    expect(container.querySelectorAll('.sl-rating__star--on')).toHaveLength(4);
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith(5);
    await expectNoAxeViolations(container);
  });

  it('can be controlled and has a default name', () => {
    function Harness() {
      const [stars, setStars] = useState(2);
      return <Rating value={stars} onChange={setStars} max={3} />;
    }
    render(<Harness />);
    expect(screen.getByRole('radiogroup', { name: 'Rating' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '2 stars out of 3' })).toBeChecked();
  });

  it('speaks Arabic with plural forms', () => {
    render(
      <MessagesProvider locale="ar">
        <Rating />
      </MessagesProvider>,
    );
    expect(screen.getByRole('radio', { name: 'نجمتان من 5' })).toBeInTheDocument();
  });
});

describe('RatingDisplay', () => {
  it('shows half stars and reads as one summary', async () => {
    const { container } = render(<RatingDisplay value={4.3} count={128} />);
    expect(screen.getByRole('img')).toHaveAccessibleName('Rated 4.5 out of 5, 128 ratings');
    expect(container.querySelectorAll('.sl-rating-display__star--on')).toHaveLength(4);
    expect(container.querySelectorAll('.sl-rating-display__star--half')).toHaveLength(1);
    await expectNoAxeViolations(container);
  });
});

describe('PhoneField', () => {
  it('builds an international number from the country and local digits', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<PhoneField label="Mobile" onChange={onChange} name="phone" />);
    const input = screen.getByRole('textbox', { name: 'Mobile' });
    expect(input).toHaveAttribute('type', 'tel');
    expect(input).toHaveAttribute('autocomplete', 'tel-national');
    expect(screen.getByRole('button', { name: /Country code/ })).toHaveTextContent('+971');
    await user.type(input, '050 123 4567');
    expect(onChange).toHaveBeenLastCalledWith('+971501234567', {
      country: 'AE',
      dialCode: '971',
      national: '501234567',
    });
    expect(container.querySelector('input[type="hidden"][name="phone"]')).toHaveValue(
      '+971501234567',
    );
    await expectNoAxeViolations(container);
  });

  it('changes country from the list', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <PhoneField
        label="Mobile"
        defaultValue="+971501234567"
        preferredCountries={['AE', 'SA', 'EG']}
        onChange={onChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: /Country code/ }));
    const options = await screen.findAllByRole('option');
    expect(options[0]).toHaveTextContent('United Arab Emirates');
    expect(options[1]).toHaveTextContent('Saudi Arabia');
    await user.click(screen.getByRole('option', { name: /Egypt/ }));
    expect(onChange).toHaveBeenLastCalledWith('+20501234567', {
      country: 'EG',
      dialCode: '20',
      national: '501234567',
    });
  });

  it('takes a pasted international number and picks its country', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<PhoneField label="Mobile" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Mobile' });
    input.focus();
    await user.paste('+44 7700 900123');
    expect(onChange).toHaveBeenLastCalledWith('+447700900123', {
      country: 'GB',
      dialCode: '44',
      national: '7700900123',
    });
    expect(screen.getByRole('button', { name: /Country code/ })).toHaveTextContent('+44');
  });

  it('can be controlled', async () => {
    const user = userEvent.setup();
    function Harness() {
      const [phone, setPhone] = useState('+966512345678');
      return (
        <>
          <PhoneField label="Mobile" value={phone} onChange={(next) => setPhone(next)} />
          <output>{phone}</output>
        </>
      );
    }
    render(<Harness />);
    const input = screen.getByRole('textbox', { name: 'Mobile' });
    expect(input).toHaveValue('512345678');
    await user.type(input, '9');
    expect(screen.getByRole('status')).toHaveTextContent('+9665123456789');
  });
});

const ITEMS: CommandItem[] = [
  { id: 'home', label: 'Go to home', icon: Home, group: 'Navigate' },
  {
    id: 'budget',
    label: 'Open budgets',
    group: 'Navigate',
    keywords: ['money', 'spending'],
  },
  {
    id: 'new',
    label: 'New transaction',
    description: 'Add income or an expense',
    icon: FilePlus,
    group: 'Create',
    shortcut: ['Ctrl', 'N'],
  },
];

describe('CommandPalette', () => {
  it('opens with Ctrl+K, filters by keywords and runs the chosen item', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const itemAction = vi.fn();
    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <CommandPalette
          open={open}
          onOpenChange={setOpen}
          items={ITEMS.map((item) =>
            item.id === 'budget' ? { ...item, onAction: itemAction } : item,
          )}
          onAction={onAction}
        />
      );
    }
    render(<Harness />);
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.keyboard('{Control>}k{/Control}');
    const dialog = await screen.findByRole('dialog', { name: 'Command palette' });
    const search = within(dialog).getByRole('searchbox');
    expect(search).toHaveFocus();
    expect(within(dialog).getAllByRole('menuitem')).toHaveLength(3);
    await user.keyboard('spend');
    expect(within(dialog).getAllByRole('menuitem')).toHaveLength(1);
    await user.keyboard('{ArrowDown}{Enter}');
    expect(itemAction).toHaveBeenCalledOnce();
    expect(onAction).toHaveBeenCalledWith('budget');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('shows groups and an empty state, and passes axe', async () => {
    const user = userEvent.setup();
    render(<CommandPalette open onOpenChange={() => {}} items={ITEMS} shortcut={false} />);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Navigate')).toBeInTheDocument();
    expect(within(dialog).getByText('Create')).toBeInTheDocument();
    await expectNoAxeViolations(dialog);
    await user.keyboard('zzzz');
    expect(within(dialog).getByText('No results')).toBeInTheDocument();
  });
});

describe('PhoneField country button name', () => {
  it('includes the visible calling code', async () => {
    const { container } = render(<PhoneField label="Mobile" />);
    expect(screen.getByRole('button', { name: /Country code/ })).toHaveAccessibleName(
      expect.stringContaining('+971'),
    );
    const results = await axe.run(container, {
      runOnly: ['label-content-name-mismatch'],
    });
    expect(results.violations).toEqual([]);
  });
});
