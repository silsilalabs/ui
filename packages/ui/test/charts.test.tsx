import { createRef } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import {
  BarChart,
  DonutChart,
  LineChart,
  Sparkline,
  ThemeProvider,
  chartColor,
  niceTicks,
} from '../src/index.js';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  });
  expect(results.violations).toEqual([]);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

const NET_WORTH = [
  { id: 'assets', label: 'Assets', data: [410, 425, 432, 450, 461, 480] },
  { id: 'debts', label: 'Debts', data: [120, 118, 115, null, 108, 104] },
];

const SPENDING = [
  { label: 'Groceries', value: 1450 },
  { label: 'Transport', value: 420 },
  { label: 'Dining', value: 610 },
  { label: 'Bills', value: 980 },
];

describe('chart helpers', () => {
  it('niceTicks returns rounded ticks covering the data range', () => {
    expect(niceTicks(0, 95)).toEqual([0, 25, 50, 75, 100]);
    expect(niceTicks(-40, 60)).toEqual([-50, -25, 0, 25, 50, 75]);
    const flat = niceTicks(5, 5);
    expect(flat[0]).toBeLessThanOrEqual(5);
    expect(flat[flat.length - 1]).toBeGreaterThanOrEqual(5);
  });

  it('chartColor maps series to --sl-chart tokens and never invents a ninth hue', () => {
    expect(chartColor(0)).toBe('var(--sl-chart-1)');
    expect(chartColor(7)).toBe('var(--sl-chart-8)');
    expect(chartColor(8)).toBe('var(--sl-muted)');
  });
});

describe('LineChart', () => {
  it('renders an accessible chart with legend, data table and no axe violations', async () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
      <ThemeProvider brand="zewar" target="scoped">
        <LineChart
          ref={ref}
          label="Net worth, last 6 months"
          title="Net worth"
          categoryHeader="Month"
          categories={MONTHS}
          series={NET_WORTH}
          referenceLine={{ value: 300, label: 'Goal' }}
          className="custom"
          data-testid="line"
        />
      </ThemeProvider>,
    );

    expect(ref.current?.tagName).toBe('FIGURE');
    expect(screen.getByTestId('line')).toHaveClass('sl-chart', 'custom');
    const plot = screen.getByRole('group', { name: 'Net worth, last 6 months' });
    expect(plot).toHaveAttribute('aria-roledescription', 'chart');
    expect(plot).toHaveAttribute('tabindex', '0');

    // Legend names every series (identity is never colour alone)
    const legend = screen.getByRole('list', { name: 'Net worth, last 6 months' });
    expect(within(legend).getByText('Assets')).toBeInTheDocument();
    expect(within(legend).getByText('Debts')).toBeInTheDocument();

    // Screen-reader table carries every value; null renders an empty cell
    const table = screen.getByRole('table', { name: 'Net worth, last 6 months' });
    expect(within(table).getByRole('columnheader', { name: 'Month' })).toBeInTheDocument();
    const aprRow = within(table).getByRole('row', { name: /Apr/ });
    expect(
      within(aprRow)
        .getAllByRole('cell')
        .map((c) => c.textContent),
    ).toEqual(['450', '']);

    // Series colours come from tokens
    const lines = container.querySelectorAll<SVGPathElement>('.sl-chart__line');
    expect(lines[0]?.style.stroke).toBe('var(--sl-chart-1)');
    expect(lines[1]?.style.stroke).toBe('var(--sl-chart-2)');
    // Null splits the debts line into two segments
    expect(lines[1]?.getAttribute('d')?.match(/M/g)).toHaveLength(2);

    expect(container.textContent).toContain('Goal 300');
    await expectNoAxeViolations(container);
  });

  it('uses the brand primary and an area wash for a single series without a legend', () => {
    const { container } = render(
      <LineChart
        label="Balance"
        categories={MONTHS}
        series={[{ id: 'b', label: 'Balance', data: [1, 2, 3, 2, 4, 5] }]}
      />,
    );
    expect(container.querySelector<SVGPathElement>('.sl-chart__line')?.style.stroke).toBe(
      'var(--sl-primary)',
    );
    expect(container.querySelector('.sl-chart__area')).not.toBeNull();
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('lets keyboard users step through points and announces them', async () => {
    const user = userEvent.setup();
    render(
      <LineChart
        label="Net worth"
        categories={MONTHS}
        series={NET_WORTH}
        formatValue={(v) => `AED ${v}`}
      />,
    );
    const plot = screen.getByRole('group', { name: 'Net worth' });
    await user.tab();
    expect(plot).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent(
      'Jan: Assets AED 410, Debts AED 120',
    );
    await user.keyboard('{End}');
    expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent('Jun:');
    expect(document.querySelector('.sl-chart__tooltip')).toHaveTextContent('AED 480');
    await user.keyboard('{Escape}');
    expect(document.querySelector('.sl-chart__tooltip')).toBeNull();
  });

  it('mirrors the time axis and arrow keys in RTL', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ThemeProvider locale="ar" target="scoped">
        <LineChart
          label="صافي الثروة"
          categories={MONTHS}
          series={[{ id: 'a', label: 'الأصول', data: [10, 20, 30, 40, 50, 60] }]}
        />
      </ThemeProvider>,
    );
    const d = container.querySelector('.sl-chart__line')?.getAttribute('d') ?? '';
    const xs = [...d.matchAll(/[ML]([\d.]+),/g)].map((m) => Number(m[1]));
    expect(xs[0]).toBeGreaterThan(xs[xs.length - 1] ?? Infinity);

    const plot = screen.getByRole('group', { name: 'صافي الثروة' });
    plot.focus();
    // In RTL, ArrowLeft moves forward in time
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent('Feb: الأصول 20');
  });
});

describe('BarChart', () => {
  it('renders columns with rounded data ends, values and an axe-clean table', async () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
      <ThemeProvider brand="sifr" target="scoped">
        <BarChart
          ref={ref}
          label="Spending by category"
          valueHeader="Spent"
          categoryHeader="Category"
          data={[...SPENDING, { label: 'Refunds', value: -200, color: 'var(--sl-success-solid)' }]}
          showValues
        />
      </ThemeProvider>,
    );
    expect(ref.current?.tagName).toBe('FIGURE');
    const bars = container.querySelectorAll<SVGPathElement>('.sl-chart__bar');
    expect(bars).toHaveLength(5);
    expect(bars[0]?.style.fill).toBe('var(--sl-primary)');
    expect(bars[4]?.style.fill).toBe('var(--sl-success-solid)');
    expect(bars[0]?.getAttribute('d')).toContain('Q');
    expect(container.querySelectorAll('.sl-chart__value-label')).toHaveLength(5);
    // A single-series bar chart has no legend
    expect(screen.queryByRole('list')).toBeNull();

    const table = screen.getByRole('table', { name: 'Spending by category' });
    expect(within(table).getByRole('columnheader', { name: 'Spent' })).toBeInTheDocument();
    expect(within(table).getByRole('row', { name: /Refunds/ })).toHaveTextContent('-200');
    await expectNoAxeViolations(container);
  });

  it('shows a tooltip and dims other bars for the active bar', async () => {
    const user = userEvent.setup();
    const { container } = render(<BarChart label="Spending" data={SPENDING} />);
    screen.getByRole('group', { name: 'Spending' }).focus();
    await user.keyboard('{Home}{ArrowRight}');
    expect(container.querySelector('.sl-chart__tooltip')).toHaveTextContent('Transport');
    expect(container.querySelectorAll('.sl-chart__bar--dimmed')).toHaveLength(3);
    fireEvent.blur(screen.getByRole('group', { name: 'Spending' }));
    expect(container.querySelector('.sl-chart__tooltip')).toBeNull();
  });
});

describe('chart review fixes', () => {
  it('scales the bar axis to fractional data instead of forcing 0–1', () => {
    const { container } = render(
      <BarChart
        label="Tiny"
        data={[
          { label: 'A', value: 0.001 },
          { label: 'B', value: 0.002 },
        ]}
      />,
    );
    const bars = container.querySelectorAll('.sl-chart__bar');
    expect(bars).toHaveLength(2);
    bars.forEach((bar) => expect(bar.getAttribute('d')).not.toBe(''));
  });

  it('uses a supplied formatValue for axis ticks and bar value labels', () => {
    const pct = (v: number) => `${Math.round(v * 100)}%`;
    const { container } = render(
      <BarChart
        label="Savings rate"
        data={[
          { label: 'Jan', value: 0.5 },
          { label: 'Feb', value: 0.25 },
        ]}
        formatValue={pct}
        showValues
      />,
    );
    const ticks = [...container.querySelectorAll('.sl-chart__axis-label')].map(
      (n) => n.textContent,
    );
    expect(ticks).toContain('20%');
    expect(ticks).not.toContain('0.2');
    const values = [...container.querySelectorAll('.sl-chart__value-label')].map(
      (n) => n.textContent,
    );
    expect(values).toEqual(['50%', '25%']);
  });

  it('localizes the chart role description', () => {
    render(
      <ThemeProvider locale="ar" target="scoped">
        <LineChart label="أ" categories={['1']} series={[{ id: 'a', label: 'أ', data: [1] }]} />
        <BarChart label="ب" data={[{ label: '1', value: 1 }]} />
        <DonutChart label="ج" data={[{ label: '1', value: 1 }]} />
      </ThemeProvider>,
    );
    for (const name of ['أ', 'ب', 'ج']) {
      expect(screen.getByRole('group', { name })).toHaveAttribute(
        'aria-roledescription',
        'مخطط بياني',
      );
    }
  });
});

describe('DonutChart', () => {
  it('renders slices from chart tokens with a legend of values and shares', async () => {
    const ref = createRef<HTMLElement>();
    const { container } = render(
      <ThemeProvider brand="zewar" theme="dark" target="scoped">
        <DonutChart
          ref={ref}
          label="Portfolio allocation"
          centerLabel="Net worth"
          data={[
            { label: 'Gold', value: 50 },
            { label: 'Silver', value: 25 },
            { label: 'Cash', value: 25 },
          ]}
        />
      </ThemeProvider>,
    );
    expect(ref.current?.tagName).toBe('FIGURE');
    const slices = container.querySelectorAll<SVGPathElement>('.sl-chart__slice');
    expect(slices).toHaveLength(3);
    expect(slices[2]?.style.fill).toBe('var(--sl-chart-3)');
    expect(container.querySelector('.sl-chart__center')).toHaveTextContent('Net worth100');
    const legend = screen.getByRole('list', { name: 'Portfolio allocation' });
    expect(within(legend).getByText('Gold').parentElement).toHaveTextContent('50 · 50%');
    await expectNoAxeViolations(container);
  });

  it('shows the hovered or focused slice in the centre', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DonutChart
        label="Allocation"
        data={[
          { label: 'Gold', value: 3 },
          { label: 'Cash', value: 1 },
        ]}
      />,
    );
    screen.getByRole('group', { name: 'Allocation' }).focus();
    await user.keyboard('{End}');
    expect(container.querySelector('.sl-chart__center')).toHaveTextContent('Cash125%');
    fireEvent.pointerEnter(container.querySelectorAll('.sl-chart__slice')[0] as Element);
    expect(container.querySelector('.sl-chart__center')).toHaveTextContent('Gold375%');
  });

  it('draws an empty track when every value is zero', () => {
    const { container } = render(<DonutChart label="Empty" data={[{ label: 'A', value: 0 }]} />);
    expect(container.querySelector('.sl-chart__track')).not.toBeNull();
    expect(container.querySelectorAll('.sl-chart__slice')).toHaveLength(0);
  });
});

describe('Sparkline', () => {
  it('is a labelled image that forwards refs and native props', async () => {
    const ref = createRef<SVGSVGElement>();
    const { container } = render(
      <Sparkline
        ref={ref}
        label="Spending, last 7 days, up 12%"
        data={[3, 5, 4, 6, 8, 7, 9]}
        color="var(--sl-chart-2)"
        area
        data-testid="spark"
      />,
    );
    const img = screen.getByRole('img', { name: 'Spending, last 7 days, up 12%' });
    expect(img).toBe(ref.current);
    expect(img).toHaveClass('sl-sparkline');
    expect(img.style.getPropertyValue('--sl-series')).toBe('var(--sl-chart-2)');
    expect(container.querySelector('.sl-sparkline__area')).not.toBeNull();
    expect(container.querySelector('.sl-sparkline__dot')).not.toBeNull();
    await expectNoAxeViolations(container);
  });

  it('handles a flat or single-point series without NaN', () => {
    const { container } = render(<Sparkline label="Flat" data={[4]} />);
    expect(container.innerHTML).not.toContain('NaN');
  });
});
