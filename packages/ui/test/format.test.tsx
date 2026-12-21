import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ThemeProvider } from '../src/foundations/ThemeProvider.js';
import { useFormatter } from '../src/lib/format.js';

function Price() {
  const format = useFormatter({ timeZone: 'UTC' });
  return (
    <p data-testid="out">
      {format.currency(1250, { minorUnits: true })} | {format.date(Date.UTC(2026, 11, 21))} |{' '}
      {format.intlLocale}
    </p>
  );
}

describe('useFormatter', () => {
  it('follows the ThemeProvider locale', () => {
    const { rerender } = render(
      <ThemeProvider locale="en" target="scoped">
        <Price />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('out').textContent).toMatch(/AED.12\.50 \| 21 Dec 2026 \| en-AE/);
    rerender(
      <ThemeProvider locale="ar" target="scoped">
        <Price />
      </ThemeProvider>,
    );
    const text = screen.getByTestId('out').textContent ?? '';
    expect(text).toMatch(/12\.50\sAED/);
    expect(text).toContain('\u200f/12');
    expect(text).toContain('ar-AE');
  });
});
