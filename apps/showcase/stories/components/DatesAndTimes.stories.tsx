import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Calendar,
  DateTimeField,
  RangeCalendar,
  Stack,
  Text,
  TimePicker,
  type DateRangeValue,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Dates & Times',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '`Calendar` and `RangeCalendar` show a month inline, for booking pages and schedules; use `DatePicker` or `DateRangePicker` when the date sits in a form. `TimePicker` takes a time of day in parts that type or step with the arrow keys, and always hands back 24-hour `HH:mm`. `DateTimeField` joins both for appointments and reminders; its value is local wall-clock time, so store a time zone beside it when the moment matters across places. Mark days that cannot be picked with `isDateUnavailable` and say why in `errorMessage`.',
      },
    },
  },
};

export default meta;

const isFriday = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay() === 5;

function Inline() {
  const [day, setDay] = useState('2026-12-21');
  return (
    <Stack gap="3">
      <Calendar
        aria-label="Delivery day"
        value={day}
        onChange={setDay}
        minValue="2026-12-01"
        isDateUnavailable={isFriday}
      />
      <Text tone="muted">Picked {day}. Fridays are closed.</Text>
    </Stack>
  );
}

export const InlineCalendar: StoryObj = {
  render: () => <Inline />,
};

function Range() {
  const [range, setRange] = useState<DateRangeValue>({ start: '2026-12-22', end: '2026-12-28' });
  return (
    <Stack gap="3">
      <RangeCalendar aria-label="Stay" value={range} onChange={setRange} visibleMonths={2} />
      <Text tone="muted">
        {range.start} to {range.end}
      </Text>
    </Stack>
  );
}

export const RangeOverTwoMonths: StoryObj = {
  render: () => <Range />,
};

export const Times: StoryObj = {
  render: () => (
    <Stack gap="5" style={{ maxInlineSize: '24rem' }}>
      <TimePicker label="Daily reminder" defaultValue="08:30" hint="Your local time" />
      <TimePicker label="Shift ends" hourCycle={24} granularity="second" defaultValue="17:00:00" />
      <TimePicker label="Pickup" error="The shop closes at 22:00" defaultValue="23:15" />
      <DateTimeField label="Appointment" defaultValue="2026-12-23T10:00" />
      <DateTimeField label="Send at" hourCycle={24} minValue="2026-12-21T00:00" required />
    </Stack>
  ),
};
