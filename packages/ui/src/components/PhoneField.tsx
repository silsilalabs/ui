import {
  forwardRef,
  useId,
  useMemo,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { ChevronDown } from 'lucide-react';
import {
  Button as AriaButton,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  Select as AriaSelect,
  type Key,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { DIAL_CODES, dialCodeFor, flagFor, splitInternational } from '../lib/dialCodes.js';
import { TopLayerPopover } from '../lib/TopLayerPopover.js';
import { cx } from '../lib/variants.js';
import { FormField } from './Form.js';
import { toWesternDigits } from '../lib/digits.js';

export interface PhoneValueDetails {
  /** ISO 3166-1 alpha-2 region, such as `AE`. */
  readonly country: string;
  /** Calling code without `+`, such as `971`. */
  readonly dialCode: string;
  /** Digits after the calling code, with a leading trunk `0` removed. */
  readonly national: string;
}

export interface PhoneFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'size' | 'prefix'
> {
  /** Visible label. Defaults to the "Phone number" message. */
  readonly label?: ReactNode;
  /** Help text under the field, linked with `aria-describedby`. Hidden while `error` is set. */
  readonly hint?: ReactNode;
  /** Error message. Marks the number input invalid and takes the place of the hint. */
  readonly error?: ReactNode;
  /** Number in international form (`+971501234567`), or `''` for empty. */
  readonly value?: string;
  /** Starting number in international form when uncontrolled. */
  readonly defaultValue?: string;
  /** Called with the international form (`''` when empty) and its parts. */
  readonly onChange?: (value: string, details: PhoneValueDetails) => void;
  /** Country picked when the value does not say. Defaults to `AE`. */
  readonly defaultCountry?: string;
  /** Countries listed first, in this order, such as `['AE', 'SA', 'EG']`. */
  readonly preferredCountries?: readonly string[];
  /** Limit the list to these countries. */
  readonly countries?: readonly string[];
}

const TRUNK_PREFIX = /^0+/;

/**
 * Phone number with a country code picker. The picker lists every country by name in
 * the reader's language, with its flag and code; the number is typed as people say
 * it locally, and the value comes out in international form (`+971501234567`).
 */
export const PhoneField = forwardRef<HTMLInputElement, PhoneFieldProps>(function PhoneField(
  {
    label,
    hint,
    error,
    value,
    defaultValue = '',
    onChange,
    defaultCountry = 'AE',
    preferredCountries = [],
    countries,
    disabled = false,
    required,
    id: idProp,
    name,
    className,
    autoComplete = 'tel-national',
    ...rest
  },
  ref,
) {
  const { t, locale } = useMessages();
  const generated = useId();
  const id = idProp ?? generated;
  const listId = `${id}-countries`;

  const initial = splitInternational(defaultValue, defaultCountry);
  const [innerCountry, setInnerCountry] = useState(initial?.region ?? defaultCountry.toUpperCase());
  const [innerNational, setInnerNational] = useState(initial?.national ?? '');
  const controlled = value !== undefined ? splitInternational(value, innerCountry) : undefined;
  const country = controlled?.region ?? innerCountry;
  const national = value !== undefined ? (controlled?.national ?? '') : innerNational;
  const dialCode = dialCodeFor(country) ?? '';

  const options = useMemo(() => {
    let names: Intl.DisplayNames | undefined;
    try {
      names = new Intl.DisplayNames([locale === 'ar' ? 'ar' : 'en'], { type: 'region' });
    } catch {
      names = undefined;
    }
    const allowed = countries ? new Set(countries.map((code) => code.toUpperCase())) : undefined;
    const list = DIAL_CODES.filter((entry) => !allowed || allowed.has(entry.region)).map(
      (entry) => ({
        ...entry,
        name: names?.of(entry.region) ?? entry.region,
      }),
    );
    const collator = new Intl.Collator(locale === 'ar' ? 'ar' : 'en');
    list.sort((a, b) => collator.compare(a.name, b.name));
    const preferred = preferredCountries
      .map((code) => list.find((entry) => entry.region === code.toUpperCase()))
      .filter((entry) => entry !== undefined);
    const rest = list.filter((entry) => !preferred.includes(entry));
    return [...preferred, ...rest];
  }, [locale, countries, preferredCountries]);

  const emit = (nextCountry: string, nextNational: string) => {
    const code = dialCodeFor(nextCountry) ?? '';
    const digits = nextNational.replace(/[^\d]/g, '').replace(TRUNK_PREFIX, '');
    onChange?.(digits ? `+${code}${digits}` : '', {
      country: nextCountry,
      dialCode: code,
      national: digits,
    });
  };

  const pickCountry = (key: Key | null) => {
    if (key === null) return;
    const next = String(key);
    setInnerCountry(next);
    emit(next, national);
  };

  const typeNumber = (typed: string) => {
    // Arabic keyboards type ٠-٩; keep them as the digits they are.
    const raw = toWesternDigits(typed);
    // A pasted international number picks its own country.
    if (raw.trim().startsWith('+')) {
      const parts = splitInternational(raw, country);
      if (parts) {
        setInnerCountry(parts.region);
        if (value === undefined) setInnerNational(parts.national);
        emit(parts.region, parts.national);
        return;
      }
    }
    const cleaned = raw.replace(/[^\d\s()-]/g, '');
    if (value === undefined) setInnerNational(cleaned);
    emit(country, cleaned);
  };

  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const fullValue = national
    ? `+${dialCode}${national.replace(/[^\d]/g, '').replace(TRUNK_PREFIX, '')}`
    : '';

  return (
    <FormField
      label={label ?? t('input.phoneLabel')}
      htmlFor={id}
      hint={hint}
      hintId={`${id}-hint`}
      error={error}
      errorId={`${id}-error`}
      {...(required !== undefined ? { required } : {})}
      className={cx('sl-phone-field', className)}
    >
      <div
        className={cx(
          'sl-control',
          Boolean(error) && 'sl-control--invalid',
          disabled && 'sl-control--disabled',
        )}
      >
        <AriaSelect
          aria-label={t('input.countryCode')}
          selectedKey={country}
          onSelectionChange={pickCountry}
          isDisabled={disabled}
          className="sl-phone-field__country"
        >
          <AriaButton
            className="sl-phone-field__country-button"
            // Name it "Country code +971" so it contains the code people see.
            aria-label={`${t('input.countryCode')} +${dialCode}`}
          >
            <span aria-hidden="true">{flagFor(country)}</span>
            <span dir="ltr" className="sl-tabular">
              +{dialCode}
            </span>
            <Icon icon={ChevronDown} size="xs" />
          </AriaButton>
          <TopLayerPopover className="sl-listbox-popover" offset={6} placement="bottom start">
            <AriaListBox id={listId} className="sl-listbox sl-phone-field__list" items={options}>
              {(item) => (
                <AriaListBoxItem
                  id={item.region}
                  textValue={item.name}
                  className="sl-listbox-option"
                >
                  <span className="sl-listbox-option__text">
                    <span>
                      <span aria-hidden="true">{flagFor(item.region)}</span> {item.name}
                    </span>
                  </span>
                  <span className="sl-phone-field__code sl-tabular" dir="ltr">
                    +{item.code}
                  </span>
                </AriaListBoxItem>
              )}
            </AriaListBox>
          </TopLayerPopover>
        </AriaSelect>
        <input
          ref={ref}
          id={id}
          type="tel"
          inputMode="tel"
          dir="ltr"
          autoComplete={autoComplete}
          className="sl-control__input sl-tabular"
          value={national}
          disabled={disabled}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) => typeNumber(event.target.value)}
          {...rest}
        />
        {name !== undefined && <input type="hidden" name={name} value={fullValue} />}
      </div>
    </FormField>
  );
});

PhoneField.displayName = 'PhoneField';
