import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Card, ErrorBoundary, Stack, Text } from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Error Boundary',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Wrap a screen or a panel in `ErrorBoundary` so a render error shows `ErrorState` with "Try again" instead of a blank screen. Use `onError` to report it and `resetKeys` (such as the route) to clear it on navigation. Errors in event handlers and async code are not caught by React boundaries.',
      },
    },
  },
};

export default meta;

function Budget({ broken }: { readonly broken: boolean }) {
  if (broken) throw new Error('Budget data could not be read');
  return <Text>Groceries: AED 1,240 of AED 1,500</Text>;
}

function Demo() {
  const [broken, setBroken] = useState(true);
  return (
    <Stack gap="3" style={{ maxInlineSize: '32rem' }}>
      <Button variant="secondary" onClick={() => setBroken((b) => !b)}>
        {broken ? 'Fix the data' : 'Break the panel'}
      </Button>
      <Card>
        <div style={{ padding: 'var(--sl-space-4)' }}>
          <ErrorBoundary resetKeys={[broken]} fallbackProps={{ headingLevel: 2 }}>
            <Budget broken={broken} />
          </ErrorBoundary>
        </div>
      </Card>
    </Stack>
  );
}

export const CatchesRenderErrors: StoryObj = {
  render: () => <Demo />,
};
