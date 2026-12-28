import { forwardRef, useEffect, useState, type FocusEvent } from 'react';
import { TextField, type TextFieldProps } from './TextField.js';

export interface MoneyFieldProps extends Omit<
  TextFieldProps,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'inputMode'
> {
  /** Whole minor units (e.g. fils: 12550 = 125.50 AED), or null when empty. */
  readonly value: number | null;
  /** Called with whole minor units as people type, or null when the field is empty. */
  readonly onChange: (minorUnits: number | null) => void;
  /** Currency code shown before the amount. Defaults to `AED`. */
  readonly currency?: string;
  /** Number of minor units per major unit (100 for AED/USD/EUR, 1000 for KWD/BHD). */
  readonly minorUnitsPerMajor?: number;
  /** Accepts a leading minus sign. */
  readonly allowNegative?: boolean;
}

function decimalsFor(minorUnitsPerMajor: number): number {
  return Math.max(0, Math.round(Math.log10(minorUnitsPerMajor)));
}

function formatMinorUnits(minorUnits: number | null, minorUnitsPerMajor: number): string {
  if (minorUnits === null || !Number.isFinite(minorUnits)) return '';
  const decimals = decimalsFor(minorUnitsPerMajor);
  return (minorUnits / minorUnitsPerMajor).toFixed(decimals);
}

/** Normalize Arabic-Indic digits (٠-٩) and Arabic decimal separator (٫) to ASCII. */
function normalizeDigits(raw: string): string {
  return raw
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, '.')
    .replace(/[,٬\s]/g, '');
}

export function parseToMinorUnits(
  input: string,
  minorUnitsPerMajor = 100,
  allowNegative = false,
): number | null {
  const cleaned = normalizeDigits(input).trim();
  if (!cleaned) return null;
  const pattern = allowNegative ? /^-?\d*(?:\.\d*)?$/ : /^\d*(?:\.\d*)?$/;
  if (!pattern.test(cleaned) || cleaned === '-' || cleaned === '.') return null;
  const parsed = Number.parseFloat(cleaned);
  if (!Number.isFinite(parsed)) return null;
  return Math.round(parsed * minorUnitsPerMajor);
}

export const MoneyField = forwardRef<HTMLInputElement, MoneyFieldProps>(function MoneyField(
  {
    value,
    onChange,
    currency = 'AED',
    minorUnitsPerMajor = 100,
    allowNegative = false,
    onBlur,
    leading,
    ...rest
  },
  ref,
) {
  const [draft, setDraft] = useState<string>(() => formatMinorUnits(value, minorUnitsPerMajor));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(formatMinorUnits(value, minorUnitsPerMajor));
    }
  }, [value, minorUnitsPerMajor, focused]);

  function handleChange(nextRaw: string) {
    setDraft(nextRaw);
    const cleaned = normalizeDigits(nextRaw).trim();
    if (cleaned === '') {
      onChange(null);
      return;
    }
    const minor = parseToMinorUnits(cleaned, minorUnitsPerMajor, allowNegative);
    if (minor !== null) {
      onChange(minor);
    }
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    setFocused(false);
    setDraft(formatMinorUnits(value, minorUnitsPerMajor));
    onBlur?.(event);
  }

  return (
    <TextField
      ref={ref}
      type="text"
      inputMode="decimal"
      tabular
      leading={leading ?? currency}
      value={draft}
      onFocus={(e) => {
        setFocused(true);
        rest.onFocus?.(e);
      }}
      onBlur={handleBlur}
      onChange={(e) => handleChange(e.target.value)}
      placeholder={rest.placeholder ?? formatMinorUnits(0, minorUnitsPerMajor)}
      {...rest}
    />
  );
});

MoneyField.displayName = 'MoneyField';
