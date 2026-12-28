import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ArrowLeft } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import {
  Button,
  ButtonLink,
  CodeInput,
  ContextMenu,
  MoneyField,
  Pagination,
  PhoneField,
  ThemeProvider,
} from '../src/index.js';
import { toWesternDigits } from '../src/lib/digits.js';

describe('Arabic-Indic digits', () => {
  it('turns both Arabic digit sets into Western digits and keeps other text', () => {
    expect(toWesternDigits('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
    expect(toWesternDigits('۰۱۲۳۴۵۶۷۸۹')).toBe('0123456789');
    expect(toWesternDigits('رمز ١٢-٣٤ ab')).toBe('رمز 12-34 ab');
  });

  it('CodeInput keeps Arabic-Indic digits as the digits they are', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(<CodeInput length={6} onComplete={onComplete} />);
    const input = screen.getByRole('textbox');
    input.focus();
    await user.paste('١٢٣ ٤٥٦');
    expect(input).toHaveValue('123456');
    expect(onComplete).toHaveBeenCalledWith('123456');
  });

  it('CodeInput alphanumeric keeps Arabic-Indic digits with letters', async () => {
    const user = userEvent.setup();
    render(<CodeInput length={4} kind="alphanumeric" />);
    const input = screen.getByRole('textbox');
    input.focus();
    await user.paste('a١b۲');
    expect(input).toHaveValue('A1B2');
  });

  it('PhoneField keeps Arabic-Indic digits', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<PhoneField label="Phone" defaultCountry="AE" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Phone' });
    input.focus();
    await user.paste('٠٥٠١٢٣٤٥٦٧');
    expect(onChange).toHaveBeenLastCalledWith(
      '+971501234567',
      expect.objectContaining({ country: 'AE', national: '501234567' }),
    );
  });

  it('MoneyField still reads Arabic-Indic digits and the Arabic decimal mark', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<MoneyField label="Amount" currency="AED" value={null} onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: /Amount/ });
    input.focus();
    await user.paste('١٢٫٥٠');
    expect(onChange).toHaveBeenLastCalledWith(1250);
  });
});

describe('Pagination in right-to-left', () => {
  it('mirrors both chevrons, so Previous points to the start in Arabic', () => {
    const { container } = render(
      <ThemeProvider brand="sifr" locale="ar" target="scoped">
        <Pagination page={2} totalPages={5} onPageChange={() => {}} />
      </ThemeProvider>,
    );
    const buttons = container.querySelectorAll('.sl-pagination > .sl-pagination__pages > button');
    expect(buttons).toHaveLength(2);
    for (const button of buttons) {
      expect(button.querySelector('.sl-icon')).toHaveClass('sl-icon--flip-rtl');
    }
  });

  it('Button and ButtonLink can mirror a leading icon', () => {
    render(
      <>
        <Button leadingIcon={ArrowLeft} flipLeadingIconInRtl>
          Back
        </Button>
        <ButtonLink href="/" leadingIcon={ArrowLeft} flipLeadingIconInRtl>
          Home
        </ButtonLink>
        <Button leadingIcon={ArrowLeft}>Plain</Button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Back' }).querySelector('.sl-icon')).toHaveClass(
      'sl-icon--flip-rtl',
    );
    expect(screen.getByRole('link', { name: 'Home' }).querySelector('.sl-icon')).toHaveClass(
      'sl-icon--flip-rtl',
    );
    expect(screen.getByRole('button', { name: 'Plain' }).querySelector('.sl-icon')).not.toHaveClass(
      'sl-icon--flip-rtl',
    );
  });
});

describe('ContextMenu keyboard anchor', () => {
  function renderMenu(locale: 'en' | 'ar') {
    return render(
      <ThemeProvider brand="sifr" locale={locale} target="scoped">
        <ContextMenu label="Actions" items={[{ id: 'copy', label: 'Copy', onAction: () => {} }]}>
          <button type="button">Row</button>
        </ContextMenu>
      </ThemeProvider>,
    );
  }

  it.each([
    ['en', '20px'],
    ['ar', '220px'],
  ] as const)('in %s anchors to the start corner of the focused element', async (locale, left) => {
    const user = userEvent.setup();
    const { container } = renderMenu(locale);
    const row = screen.getByRole('button', { name: 'Row' });
    row.getBoundingClientRect = () =>
      ({
        left: 20,
        right: 220,
        top: 10,
        bottom: 50,
        width: 200,
        height: 40,
        x: 20,
        y: 10,
      }) as DOMRect;
    row.focus();
    await user.keyboard('{Shift>}{F10}{/Shift}');
    await screen.findByRole('menu');
    const anchor = container.querySelector<HTMLElement>('.sl-context-menu__anchor')!;
    expect(anchor.style.left).toBe(left);
    expect(anchor.style.top).toBe('50px');
  });
});
