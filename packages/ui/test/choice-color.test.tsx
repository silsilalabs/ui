import { createRef, useState } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { CreditCard, Wallet } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { ChoiceCard, ChoiceCardGroup, ColorInput } from '../src/index.js';

async function expectNoAxeViolations(container: Element) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations).toEqual([]);
}

describe('ChoiceCardGroup', () => {
  it('works as a radio group of cards, with the keyboard, and passes axe', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <ChoiceCardGroup ref={ref} label="Plan" hint="You can change it later" onChange={onChange}>
        <ChoiceCard value="monthly" title="Monthly" description="Cancel any time" meta="AED 19" />
        <ChoiceCard value="yearly" title="Yearly" description="Two months free" meta="AED 190" />
        <ChoiceCard value="family" title="Family" disabled />
      </ChoiceCardGroup>,
    );
    const group = screen.getByRole('radiogroup', { name: 'Plan' });
    expect(ref.current).toBe(group);
    await user.click(screen.getByText('Yearly'));
    expect(onChange).toHaveBeenLastCalledWith('yearly');
    expect(screen.getByRole('radio', { name: /Yearly/ })).toBeChecked();
    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith('monthly');
    expect(screen.getByRole('radio', { name: /Family/ })).toBeDisabled();
    await expectNoAxeViolations(container);
  });

  it('works as a checkbox group when selectionMode is multiple', async () => {
    const user = userEvent.setup();
    function Harness() {
      const [value, setValue] = useState<string[]>(['card']);
      return (
        <>
          <ChoiceCardGroup
            selectionMode="multiple"
            label="Pay with"
            value={value}
            onChange={setValue}
          >
            <ChoiceCard value="card" title="Card" icon={CreditCard} />
            <ChoiceCard value="cash" title="Cash" icon={Wallet} />
          </ChoiceCardGroup>
          <p>Chosen: {value.join(',')}</p>
        </>
      );
    }
    const { container } = render(<Harness />);
    const group = screen.getByRole('group', { name: 'Pay with' });
    const boxes = within(group).getAllByRole('checkbox');
    expect(boxes).toHaveLength(2);
    expect(boxes[0]).toBeChecked();
    await user.click(screen.getByText('Cash'));
    expect(screen.getByText('Chosen: card,cash')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('shows an error and marks the group invalid', () => {
    render(
      <ChoiceCardGroup label="Plan" error="Choose a plan">
        <ChoiceCard value="a" title="A" />
      </ChoiceCardGroup>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Choose a plan');
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('ColorInput', () => {
  it('takes a typed hex value and reports it in uppercase', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <ColorInput
        label="Category colour"
        defaultValue="#54245F"
        onChange={onChange}
        hint="Any colour"
      />,
    );
    const input = screen.getByRole('textbox', { name: 'Category colour' });
    expect(input).toHaveValue('#54245F');
    await user.clear(input);
    await user.type(input, '#0a7c59');
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith('#0A7C59');
    await expectNoAxeViolations(container);
  });

  it('opens a picker with a colour area and hue slider from the swatch', async () => {
    const user = userEvent.setup();
    render(<ColorInput label="Colour" value="#2255AA" />);
    await user.click(screen.getByRole('button', { name: 'Choose a colour' }));
    const dialog = await screen.findByRole('dialog', { name: 'Choose a colour' });
    expect(within(dialog).getAllByRole('slider').length).toBeGreaterThanOrEqual(2);
    await expectNoAxeViolations(dialog);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('shows an error', () => {
    render(<ColorInput label="Colour" error="Pick a darker colour" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Pick a darker colour');
    expect(screen.getByRole('textbox', { name: 'Colour' })).toHaveAttribute('aria-invalid', 'true');
  });
});
