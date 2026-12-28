import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { AlignCenter, AlignLeft, Bell, Bold, Italic } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import {
  AvatarGroup,
  IconButton,
  Image,
  MessagesProvider,
  NotificationDot,
  ScrollArea,
  ToggleGroup,
} from '../src/index.js';

async function expectNoAxeViolations(container: Element) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations).toEqual([]);
}

describe('AvatarGroup', () => {
  it('shows up to max avatars and names the rest', async () => {
    const { container } = render(
      <AvatarGroup
        label="Household"
        max={2}
        people={[{ name: 'Maya Farouk' }, { name: 'Omar' }, { name: 'Sam' }, { name: 'Lee' }]}
      />,
    );
    expect(screen.getByRole('group', { name: 'Household' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Maya Farouk' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '2 more people' })).toHaveTextContent('+2');
    expect(screen.queryByRole('img', { name: 'Sam' })).toBeNull();
    await expectNoAxeViolations(container);
  });

  it('uses Arabic plural forms', () => {
    render(
      <MessagesProvider locale="ar">
        <AvatarGroup max={1} people={[{ name: 'A' }, { name: 'B' }, { name: 'C' }]} />
      </MessagesProvider>,
    );
    expect(screen.getByRole('img', { name: 'شخصان آخران' })).toBeInTheDocument();
  });
});

describe('NotificationDot', () => {
  it('shows a count with a screen-reader label, caps it, and hides at zero', async () => {
    const { container, rerender } = render(
      <NotificationDot count={3}>
        <IconButton icon={Bell} label="Notifications" />
      </NotificationDot>,
    );
    expect(container.querySelector('.sl-notification-dot__badge')).toHaveTextContent('3');
    expect(screen.getByText('3 new notifications')).toHaveClass('sl-visually-hidden');
    await expectNoAxeViolations(container);
    rerender(
      <NotificationDot count={250}>
        <IconButton icon={Bell} label="Notifications" />
      </NotificationDot>,
    );
    expect(container.querySelector('.sl-notification-dot__badge')).toHaveTextContent('99+');
    rerender(
      <NotificationDot count={0}>
        <IconButton icon={Bell} label="Notifications" />
      </NotificationDot>,
    );
    expect(container.querySelector('.sl-notification-dot__badge')).toBeNull();
  });

  it('shows a plain dot without a count', () => {
    const { container } = render(
      <NotificationDot label="Unread">
        <span>Inbox</span>
      </NotificationDot>,
    );
    const badge = container.querySelector('.sl-notification-dot__badge');
    expect(badge).not.toHaveClass('sl-notification-dot__badge--count');
    expect(badge).toHaveTextContent('Unread');
  });
});

describe('Image', () => {
  it('reserves its ratio, lazy-loads, and falls back on error', async () => {
    const onError = vi.fn();
    const ref = createRef<HTMLImageElement>();
    const { container } = render(
      <Image ref={ref} src="/missing.png" alt="Gold bangle" ratio="4 / 3" onError={onError} />,
    );
    const img = screen.getByRole('img', { name: 'Gold bangle' });
    expect(img).toBe(ref.current);
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(container.firstElementChild).toHaveStyle({ aspectRatio: '4 / 3' });
    fireEvent.error(img);
    expect(onError).toHaveBeenCalled();
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByRole('img', { name: 'Gold bangle' })).toHaveClass('sl-image__fallback');
    await expectNoAxeViolations(container);
  });
});

describe('ScrollArea', () => {
  it('is a named, focusable region', async () => {
    const { container } = render(
      <ScrollArea aria-label="Recent transactions" maxSize="10rem">
        <p>Row</p>
      </ScrollArea>,
    );
    const region = screen.getByRole('region', { name: 'Recent transactions' });
    expect(region).toHaveAttribute('tabindex', '0');
    await expectNoAxeViolations(container);
  });
});

describe('ToggleGroup', () => {
  it('keeps one pressed in single mode and reports changes', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <ToggleGroup
        aria-label="Alignment"
        defaultValue={['start']}
        onChange={onChange}
        items={[
          { id: 'start', label: 'Start', icon: AlignLeft, iconOnly: true },
          { id: 'center', label: 'Centre', icon: AlignCenter, iconOnly: true },
        ]}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Start' })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'Centre' }));
    expect(onChange).toHaveBeenLastCalledWith(['center']);
    expect(screen.getByRole('radio', { name: 'Start' })).not.toBeChecked();
    await expectNoAxeViolations(container);
  });

  it('allows several pressed in multiple mode', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ToggleGroup
        aria-label="Format"
        selectionMode="multiple"
        onChange={onChange}
        items={[
          { id: 'bold', label: 'Bold', icon: Bold },
          { id: 'italic', label: 'Italic', icon: Italic },
        ]}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Bold' }));
    await user.click(screen.getByRole('button', { name: 'Italic' }));
    expect(onChange).toHaveBeenLastCalledWith(['bold', 'italic']);
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');
  });
});
