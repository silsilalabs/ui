import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { FileInput, PasswordField, RangeSlider, Slider } from '../src/index.js';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  });
  expect(results.violations).toEqual([]);
}

describe('PasswordField toggle', () => {
  it('renders an app-provided toggle and keeps visibility state', async () => {
    const user = userEvent.setup();
    const onVisibleChange = vi.fn();
    const { container } = render(
      <PasswordField
        label="Passphrase"
        defaultValue="secret"
        onVisibleChange={onVisibleChange}
        renderToggle={({ visible, toggle, label }) => (
          <button type="button" aria-label={label} aria-pressed={visible} onClick={toggle}>
            {visible ? 'Hide' : 'Show'}
          </button>
        )}
      />,
    );
    const input = screen.getByLabelText('Passphrase');
    expect(input).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
    expect(onVisibleChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('button', { name: 'Hide password' })).toHaveTextContent('Hide');
    await expectNoAxeViolations(container);
  });

  it('supports controlled visibility and hiding the toggle', () => {
    const { rerender } = render(<PasswordField label="PIN" visible hideToggle />);
    expect(screen.getByLabelText('PIN')).toHaveAttribute('type', 'text');
    expect(screen.queryByRole('button')).toBeNull();
    rerender(<PasswordField label="PIN" visible={false} hideToggle />);
    expect(screen.getByLabelText('PIN')).toHaveAttribute('type', 'password');
  });
});

describe('Slider marks and RangeSlider', () => {
  it('draws a mark per step and labels given marks', async () => {
    const { container, rerender } = render(
      <Slider label="Rating" minValue={0} maxValue={4} step={1} defaultValue={2} marks />,
    );
    expect(container.querySelectorAll('.sl-slider__mark')).toHaveLength(5);
    expect(container.querySelectorAll('.sl-slider__mark--active')).toHaveLength(3);
    rerender(
      <Slider
        label="Rating"
        minValue={0}
        maxValue={100}
        step={25}
        defaultValue={50}
        marks={[0, { value: 50, label: 'Half' }, { value: 100, label: 'Full' }, 150]}
      />,
    );
    expect(container.querySelectorAll('.sl-slider__mark')).toHaveLength(3);
    expect(screen.getByText('Half')).toBeInTheDocument();
    expect(container.querySelector('.sl-slider--labelled-marks')).not.toBeNull();
    await expectNoAxeViolations(container);
  });

  it('skips step marks when there would be too many', () => {
    const { container } = render(<Slider label="Big" minValue={0} maxValue={1000} marks />);
    expect(container.querySelectorAll('.sl-slider__mark')).toHaveLength(0);
  });

  it('renders two thumbs and reports a pair', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <RangeSlider
        label="Price"
        minValue={0}
        maxValue={100}
        step={10}
        defaultValue={[20, 60]}
        onChange={onChange}
        thumbLabels={['Minimum', 'Maximum']}
      />,
    );
    const thumbs = screen.getAllByRole('slider');
    expect(thumbs).toHaveLength(2);
    expect(thumbs[0]).toHaveValue('20');
    expect(thumbs[1]).toHaveValue('60');
    await userEvent.setup().type(thumbs[0]!, '{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith([30, 60]);
    await expectNoAxeViolations(container);
  });
});

describe('FileInput', () => {
  function Demo({ maxSizeBytes }: { maxSizeBytes?: number }) {
    const [file, setFile] = useState<File | null>(null);
    return (
      <FileInput
        label="Receipt"
        value={file}
        onChange={setFile}
        {...(maxSizeBytes !== undefined ? { maxSizeBytes } : {})}
      />
    );
  }

  it('picks, shows and clears a single file', async () => {
    const user = userEvent.setup();
    const { container } = render(<Demo />);
    expect(screen.getByText('No file chosen')).toBeInTheDocument();
    const input = screen.getByLabelText('Receipt');
    await user.upload(input, new File(['x'], 'receipt.pdf', { type: 'application/pdf' }));
    expect(screen.getByText('receipt.pdf')).toBeInTheDocument();
    await expectNoAxeViolations(container);
    await user.click(screen.getByRole('button', { name: 'Remove receipt.pdf' }));
    expect(screen.getByText('No file chosen')).toBeInTheDocument();
  });

  it('rejects files over the size limit', async () => {
    const user = userEvent.setup();
    render(<Demo maxSizeBytes={1} />);
    await user.upload(screen.getByLabelText('Receipt'), new File(['xyz'], 'big.png'));
    expect(screen.getByRole('alert')).toHaveTextContent('File exceeds the maximum allowed size.');
    expect(screen.getByText('No file chosen')).toBeInTheDocument();
  });
});
