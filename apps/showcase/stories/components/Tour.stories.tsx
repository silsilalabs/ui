import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarChart3, Plus, Settings } from 'lucide-react';
import { Button, Inline, Stack, Text, Tour, type TourStep } from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Tour',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '`Tour` shows a short series of tips that point at parts of the page. Keep it to three or four steps, each about something people can do right now, and start it only once, after people have seen the page. Write titles as what people can do ("Add a transaction"), not what the thing is. Steps whose target is missing are skipped; people can leave at any time with Skip.',
      },
    },
  },
};

export default meta;

function Demo() {
  const [open, setOpen] = useState(false);
  const addRef = useRef<HTMLButtonElement>(null);
  const steps: TourStep[] = [
    {
      id: 'add',
      target: addRef,
      title: 'Add a transaction',
      body: 'Log income or an expense in a few taps.',
    },
    {
      id: 'insights',
      target: '#tour-insights',
      title: 'See where your money went',
      body: 'Insights group your spending by category.',
    },
    {
      id: 'settings',
      target: '#tour-settings',
      title: 'Make it yours',
      body: 'Change your currency, theme and language here.',
      placement: 'top',
    },
  ];
  return (
    <Stack gap="5">
      <Inline gap="2">
        <Button ref={addRef} leadingIcon={Plus}>
          Add
        </Button>
        <Button id="tour-insights" variant="secondary" leadingIcon={BarChart3}>
          Insights
        </Button>
        <Button id="tour-settings" variant="ghost" leadingIcon={Settings}>
          Settings
        </Button>
      </Inline>
      <div>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Start the tour
        </Button>
      </div>
      <Text tone="muted">The tour opens from the button above.</Text>
      <Tour steps={steps} open={open} onOpenChange={setOpen} />
    </Stack>
  );
}

export const ProductTour: StoryObj = {
  render: () => <Demo />,
};
