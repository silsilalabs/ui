import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { ArrowRight } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { ButtonLink, MessagesProvider } from '../src/index.js';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations).toEqual([]);
}

describe('ButtonLink', () => {
  it('renders a real link with button classes, forwards refs and passes axe', async () => {
    const ref = createRef<HTMLAnchorElement>();
    const { container } = render(
      <ButtonLink
        ref={ref}
        href="/accounts"
        variant="primary"
        size="lg"
        trailingIcon={ArrowRight}
        flipTrailingIconInRtl
        className="app-cta"
        data-testid="cta"
      >
        View accounts
      </ButtonLink>,
    );
    const link = screen.getByRole('link', { name: 'View accounts' });
    expect(link).toBe(ref.current);
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/accounts');
    expect(link).toHaveClass('sl-button', 'sl-button--primary', 'sl-button--lg', 'app-cta');
    expect(link.querySelector('.sl-icon--flip-rtl')).not.toBeNull();
    expect(link).not.toHaveAttribute('type');
    await expectNoAxeViolations(container);
  });

  it('is keyboard focusable and activates on Enter', async () => {
    const onClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    render(
      <ButtonLink href="/next" onClick={onClick}>
        Next
      </ButtonLink>,
    );
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Next' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('opens external links safely and announces the new tab', async () => {
    const { container } = render(
      <MessagesProvider locale="ar">
        <ButtonLink href="https://silsilalabs.com" external variant="secondary">
          الموقع
        </ButtonLink>
      </MessagesProvider>,
    );
    const link = screen.getByRole('link', { name: /الموقع.*علامة تبويب جديدة/ });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expectNoAxeViolations(container);
  });

  it('disabled links drop href, leave the tab order and ignore clicks', async () => {
    const onClick = vi.fn();
    const { container } = render(
      <ButtonLink href="/export" disabled onClick={onClick}>
        Export
      </ButtonLink>,
    );
    const link = screen.getByRole('link', { name: 'Export' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('tabindex', '-1');
    await userEvent.click(link);
    expect(onClick).not.toHaveBeenCalled();
    await expectNoAxeViolations(container);
  });
});
