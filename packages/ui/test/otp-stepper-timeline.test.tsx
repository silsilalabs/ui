import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { CheckCircle2, Package } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { CodeInput, MessagesProvider, Stepper, Timeline } from '../src/index.js';

async function expectNoAxeViolations(container: Element) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations).toEqual([]);
}

describe('CodeInput', () => {
  it('is one labelled input that keeps digits only and completes at full length', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onComplete = vi.fn();
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <CodeInput ref={ref} length={4} onChange={onChange} onComplete={onComplete} />,
    );
    const input = screen.getByRole('textbox', { name: 'Verification code' });
    expect(input).toBe(ref.current);
    expect(input).toHaveAttribute('autocomplete', 'one-time-code');
    expect(input).toHaveAttribute('inputmode', 'numeric');
    expect(input).toHaveAccessibleDescription('Enter the 4-digit code');
    await user.type(input, '1a2b3');
    expect(onChange).toHaveBeenLastCalledWith('123');
    expect(onComplete).not.toHaveBeenCalled();
    await user.type(input, '45');
    expect(onComplete).toHaveBeenCalledWith('1234');
    expect(input).toHaveValue('1234');
    expect(container.querySelectorAll('.sl-code-input__box--filled')).toHaveLength(4);
    await expectNoAxeViolations(container);
  });

  it('takes a pasted code and hides a secret PIN', async () => {
    const user = userEvent.setup();
    const { container } = render(<CodeInput label="PIN" length={4} secret />);
    const input = container.querySelector('input')!;
    expect(input).toHaveAttribute('type', 'password');
    input.focus();
    await user.paste('9876');
    expect(input).toHaveValue('9876');
    expect(container.querySelector('.sl-code-input__boxes')).toHaveTextContent('••••');
  });

  it('shows an error', () => {
    render(<CodeInput error="That code has expired" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('That code has expired');
  });
});

const STEPS = [
  { id: 'income', label: 'Income' },
  { id: 'bills', label: 'Bills', description: 'Rent, DEWA, phone' },
  { id: 'goals', label: 'Goals' },
];

describe('Stepper', () => {
  it('marks the current step, announces progress and lets people go back', async () => {
    const user = userEvent.setup();
    const onStepSelect = vi.fn();
    const { container } = render(
      <Stepper
        aria-label="Set up your budget"
        steps={STEPS}
        current={1}
        onStepSelect={onStepSelect}
      />,
    );
    expect(screen.getByRole('navigation', { name: 'Set up your budget' })).toBeInTheDocument();
    const items = screen.getAllByRole('listitem');
    expect(items[1]).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Income, Completed/ }));
    expect(onStepSelect).toHaveBeenCalledWith(0);
    expect(screen.getAllByRole('button')).toHaveLength(1);
    // One hidden line between each pair of steps, none after the last.
    const connectors = container.querySelectorAll('.sl-stepper__connector');
    expect(connectors).toHaveLength(STEPS.length - 1);
    connectors.forEach((line) => expect(line).toHaveAttribute('aria-hidden', 'true'));
    expect(items.at(-1)?.querySelector('.sl-stepper__connector')).toBeNull();
    await expectNoAxeViolations(container);
  });

  it('speaks Arabic', () => {
    render(
      <MessagesProvider locale="ar">
        <Stepper steps={STEPS} current={0} />
      </MessagesProvider>,
    );
    expect(screen.getByText('الخطوة 1 من 3')).toBeInTheDocument();
  });
});

describe('Timeline', () => {
  it('lists events in order with machine-readable times', async () => {
    const { container } = render(
      <Timeline
        aria-label="Order history"
        items={[
          { id: 'a', title: 'Ordered', time: '18 Dec', dateTime: '2026-12-18', icon: Package },
          { id: 'b', title: 'Delivered', time: 'Today', tone: 'success', icon: CheckCircle2 },
        ]}
      />,
    );
    const list = screen.getByRole('list', { name: 'Order history' });
    expect(list.tagName).toBe('OL');
    expect(container.querySelector('time')).toHaveAttribute('datetime', '2026-12-18');
    await expectNoAxeViolations(container);
  });
});
