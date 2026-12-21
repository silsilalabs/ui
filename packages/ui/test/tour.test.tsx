import { useRef, useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { Button, MessagesProvider, Tour, type TourStep } from '../src/index.js';

function Page({
  onFinish,
  onStepChange,
  extraStep,
}: {
  onFinish?: () => void;
  onStepChange?: (index: number) => void;
  extraStep?: TourStep;
}) {
  const [open, setOpen] = useState(true);
  const addRef = useRef<HTMLButtonElement>(null);
  const steps: TourStep[] = [
    { id: 'add', target: addRef, title: 'Add a transaction', body: 'Start here.' },
    ...(extraStep ? [extraStep] : []),
    { id: 'insights', target: '#insights', title: 'See where it went', placement: 'top' },
  ];
  return (
    <>
      <Button ref={addRef}>Add</Button>
      <Button id="insights">Insights</Button>
      <Tour
        steps={steps}
        open={open}
        onOpenChange={setOpen}
        {...(onFinish ? { onFinish } : {})}
        {...(onStepChange ? { onStepChange } : {})}
      />
    </>
  );
}

describe('Tour', () => {
  it('points at each target in turn, goes back, finishes and passes axe', async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    render(<Page onFinish={onFinish} />);
    const dialog = await screen.findByRole('dialog', { name: 'Add a transaction' });
    expect(screen.getByText('Step 1 of 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add', hidden: true })).toHaveAttribute(
      'data-sl-tour-target',
    );
    const results = await axe.run(dialog, { rules: { 'color-contrast': { enabled: false } } });
    expect(results.violations).toEqual([]);
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByRole('dialog', { name: 'See where it went' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add', hidden: true })).not.toHaveAttribute(
      'data-sl-tour-target',
    );
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(await screen.findByRole('dialog', { name: 'Add a transaction' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(await screen.findByRole('button', { name: 'Done' }));
    expect(onFinish).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('skips a step whose target is missing, and can be skipped', async () => {
    const user = userEvent.setup();
    const onFinish = vi.fn();
    const onStepChange = vi.fn();
    render(
      <Page
        onFinish={onFinish}
        onStepChange={onStepChange}
        extraStep={{ id: 'gone', target: '#not-there', title: 'Missing' }}
      />,
    );
    await user.click(await screen.findByRole('button', { name: 'Next' }));
    expect(await screen.findByRole('dialog', { name: 'See where it went' })).toBeInTheDocument();
    expect(screen.getByText('Step 3 of 3')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Skip tour' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('speaks Arabic', async () => {
    render(
      <MessagesProvider locale="ar">
        <Page />
      </MessagesProvider>,
    );
    expect(await screen.findByRole('button', { name: 'التالي' })).toBeInTheDocument();
  });
});
