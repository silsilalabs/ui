import { createRef, useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import {
  Calendar,
  DatePicker,
  DateTimeField,
  MessagesProvider,
  RangeCalendar,
  TimePicker,
} from '../src/index.js';

async function expectNoAxeViolations(container: Element) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations).toEqual([]);
}

describe('Calendar', () => {
  it('shows the month inline, picks a date with mouse and keyboard, and passes axe', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <Calendar
        ref={ref}
        defaultFocusedValue="2026-12-15"
        onChange={onChange}
        data-testid="cal"
        isDateUnavailable={(iso) => iso === '2026-12-25'}
      />,
    );
    const grid = screen.getByRole('grid');
    expect(ref.current).toBe(screen.getByTestId('cal'));
    expect(screen.getByRole('application', { name: /Calendar/ })).toBeInTheDocument();
    await user.click(within(grid).getByRole('button', { name: /December 10, 2026/ }));
    expect(onChange).toHaveBeenLastCalledWith('2026-12-10');
    await user.keyboard('{ArrowRight}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('2026-12-11');
    expect(within(grid).getByRole('button', { name: /December 25, 2026/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await expectNoAxeViolations(container);
  });

  it('respects min and max and can show two months', () => {
    render(
      <Calendar
        defaultValue="2026-12-15"
        minValue="2026-12-10"
        maxValue="2027-01-20"
        visibleMonths={2}
      />,
    );
    expect(screen.getAllByRole('grid')).toHaveLength(2);
    expect(screen.getByRole('button', { name: /December 9, 2026/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('speaks Arabic', () => {
    render(
      <MessagesProvider locale="ar">
        <Calendar defaultValue="2026-12-15" />
      </MessagesProvider>,
    );
    expect(screen.getByRole('application', { name: /التقويم/ })).toBeInTheDocument();
  });
});

describe('RangeCalendar', () => {
  it('picks a start and end date', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <RangeCalendar defaultFocusedValue="2026-12-01" onChange={onChange} aria-label="Stay" />,
    );
    await user.click(screen.getByRole('button', { name: /December 3, 2026/ }));
    await user.click(screen.getByRole('button', { name: /December 7, 2026/ }));
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-03', end: '2026-12-07' });
    expect(container.querySelector('.sl-calendar--range')).not.toBeNull();
    await expectNoAxeViolations(container);
  });
});

describe('TimePicker', () => {
  it('takes typed hours and minutes as 24-hour HH:mm and passes axe', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <TimePicker label="Reminder" hourCycle={24} onChange={onChange} hint="Your local time" />,
    );
    const hour = screen.getByRole('spinbutton', { name: /hour/i });
    await user.click(hour);
    await user.keyboard('0930');
    expect(onChange).toHaveBeenLastCalledWith('09:30');
    expect(screen.getByText('Your local time')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('shows a controlled value and an error', () => {
    function Harness() {
      const [time, setTime] = useState<string | null>('18:45');
      return <TimePicker label="Start" value={time} onChange={setTime} error="Too late" />;
    }
    render(<Harness />);
    expect(screen.getByRole('spinbutton', { name: /minute/i })).toHaveAttribute(
      'aria-valuenow',
      '45',
    );
    expect(screen.getByText('Too late')).toBeInTheDocument();
  });

  it('has a default name without a label', () => {
    render(<TimePicker />);
    expect(screen.getByRole('group', { name: 'Time' })).toBeInTheDocument();
  });
});

describe('DateTimeField', () => {
  it('takes a date and time as YYYY-MM-DDTHH:mm and passes axe', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <DateTimeField
        label="Appointment"
        hourCycle={24}
        defaultValue="2026-12-21T09:00"
        onChange={onChange}
      />,
    );
    await user.click(screen.getByRole('spinbutton', { name: /minute/i }));
    await user.keyboard('30');
    expect(onChange).toHaveBeenLastCalledWith('2026-12-21T09:30');
    await expectNoAxeViolations(container);
  });

  it('opens a calendar and keeps the time when the day changes', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DateTimeField
        label="Appointment"
        hourCycle={24}
        defaultValue="2026-12-21T14:15"
        onChange={onChange}
      />,
    );
    await user.click(screen.getByRole('button', { name: /Choose date/ }));
    await user.click(await screen.findByRole('button', { name: /December 23, 2026/ }));
    expect(onChange).toHaveBeenLastCalledWith('2026-12-23T14:15');
  });
});

describe('DatePicker after the calendar refactor', () => {
  it('still opens its calendar and picks a date', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker label="Due" defaultValue="2026-12-21" onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: /Choose date/ }));
    await user.click(await screen.findByRole('button', { name: /December 24, 2026/ }));
    expect(onChange).toHaveBeenLastCalledWith('2026-12-24');
  });
});
