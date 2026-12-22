import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CheckCircle2, CreditCard, Package, Truck } from 'lucide-react';
import { Button, CodeInput, Inline, Stack, Stepper, Timeline } from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Flows & Codes',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '`CodeInput` takes a one-time code or PIN in separate boxes; it is a single input underneath, so paste and SMS autofill work. `Stepper` shows progress through a multi-step form or onboarding; keep labels to one or two words and let people go back only to completed steps. `Timeline` lists events in order, such as an order\'s history; write times the way people say them ("Today, 9:41") and pass `dateTime` for machines.',
      },
    },
  },
};

export default meta;

function Codes() {
  const [done, setDone] = useState<string | null>(null);
  return (
    <Stack gap="5">
      <CodeInput onComplete={setDone} hint={done ? `Got ${done}` : undefined} />
      <CodeInput label="PIN" length={4} secret />
      <CodeInput label="Invite code" kind="alphanumeric" length={6} error="That code has expired" />
    </Stack>
  );
}

export const OneTimeCodes: StoryObj = {
  render: () => <Codes />,
};

const STEPS = [
  { id: 'income', label: 'Income', description: 'Salary and side income' },
  { id: 'bills', label: 'Bills', description: 'Rent, DEWA, phone' },
  { id: 'goals', label: 'Goals' },
  { id: 'review', label: 'Review' },
];

function Wizard() {
  const [current, setCurrent] = useState(1);
  return (
    <Stack gap="4" style={{ maxInlineSize: '48rem' }}>
      <Stepper
        aria-label="Set up your budget"
        steps={STEPS}
        current={current}
        onStepSelect={setCurrent}
      />
      <Inline gap="2">
        <Button variant="secondary" onClick={() => setCurrent((c) => Math.max(0, c - 1))}>
          Back
        </Button>
        <Button onClick={() => setCurrent((c) => Math.min(STEPS.length, c + 1))}>Next</Button>
      </Inline>
      <Stepper aria-label="Vertical example" steps={STEPS} current={2} orientation="vertical" />
    </Stack>
  );
}

export const Steps: StoryObj = {
  render: () => <Wizard />,
};

const LONG_STEPS = [
  { id: 'account', label: 'Your account', description: 'Name and email' },
  { id: 'household', label: 'Household members', description: 'Who shares the budget' },
  { id: 'accounts', label: 'Bank accounts', description: 'Cards and savings' },
  { id: 'categories', label: 'Categories' },
  { id: 'done', label: 'Done' },
];

/**
 * Horizontal Stepper at every point of progress, with short and long labels. The line
 * between steps sits in the space after each step's text, never across a label.
 */
export const HorizontalSteps: StoryObj = {
  render: () => (
    <Stack gap="5">
      {[0, 1, 2, STEPS.length].map((current) => (
        <Stepper
          key={current}
          aria-label={`Budget set-up, step ${Math.min(current + 1, STEPS.length)}`}
          steps={STEPS}
          current={current}
          data-testid="horizontal-stepper"
        />
      ))}
      <Stepper
        aria-label="Household set-up"
        steps={LONG_STEPS}
        current={2}
        data-testid="horizontal-stepper"
      />
      <div style={{ maxInlineSize: '40rem' }}>
        <Stepper
          aria-label="Narrow set-up"
          steps={LONG_STEPS}
          current={1}
          onStepSelect={() => {}}
          data-testid="horizontal-stepper"
        />
      </div>
    </Stack>
  ),
};

export const History: StoryObj = {
  render: () => (
    <div style={{ maxInlineSize: '28rem' }}>
      <Timeline
        aria-label="Order history"
        items={[
          {
            id: 'paid',
            title: 'Paid',
            description: 'Visa ending 4821',
            time: '18 Dec, 10:02',
            dateTime: '2026-12-18T10:02',
            icon: CreditCard,
            tone: 'primary',
          },
          {
            id: 'packed',
            title: 'Packed',
            time: '19 Dec, 16:40',
            dateTime: '2026-12-19T16:40',
            icon: Package,
            tone: 'primary',
          },
          {
            id: 'shipped',
            title: 'On its way',
            description: 'Courier expects to deliver today',
            time: 'Today, 8:15',
            icon: Truck,
            tone: 'warning',
          },
          { id: 'delivered', title: 'Delivered', icon: CheckCircle2 },
        ]}
      />
    </div>
  ),
};
