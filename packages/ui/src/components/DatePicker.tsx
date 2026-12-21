import { forwardRef, lazy, Suspense, type ReactNode } from 'react';
import { parseDate, type CalendarDate } from '@internationalized/date';
import { AlertCircle, Calendar as CalendarIcon } from 'lucide-react';
import {
  Button as AriaButton,
  DateInput as AriaDateInput,
  DatePicker as AriaDatePicker,
  DateRangePicker as AriaDateRangePicker,
  DateSegment as AriaDateSegment,
  Dialog as AriaDialog,
  Group as AriaGroup,
  Label as AriaLabel,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { TopLayerPopover } from '../lib/TopLayerPopover.js';

// The calendar grid (and its per-locale strings) loads when the popover first opens.
const calendarModule = () => import('./DatePickerCalendar.js');
const LazySingleCalendar = lazy(() =>
  calendarModule().then((m) => ({ default: m.DatePickerSingleCalendar })),
);
const LazyRangeCalendar = lazy(() =>
  calendarModule().then((m) => ({ default: m.DatePickerRangeCalendar })),
);

/** Loads the calendar popover ahead of the first open. Optional. */
export function preloadDatePickerCalendar(): Promise<unknown> {
  return calendarModule();
}

function safeParseDate(iso?: string | null): CalendarDate | null {
  if (!iso) return null;
  try {
    return parseDate(iso);
  } catch {
    return null;
  }
}

export interface DatePickerProps {
  readonly label?: ReactNode;
  readonly hint?: ReactNode;
  readonly error?: ReactNode;
  /** ISO date string 'YYYY-MM-DD'. */
  readonly value?: string | null;
  readonly defaultValue?: string;
  readonly onChange?: (isoDate: string | null) => void;
  readonly minValue?: string;
  readonly maxValue?: string;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly className?: string;
}

export const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>(function DatePicker(
  {
    label,
    hint,
    error,
    value,
    defaultValue,
    onChange,
    minValue,
    maxValue,
    required = false,
    disabled = false,
    className,
  },
  ref,
) {
  const { t } = useMessages();
  const parsedValue = value !== undefined ? safeParseDate(value) : undefined;
  const parsedDefault = defaultValue !== undefined ? safeParseDate(defaultValue) : undefined;
  const parsedMin = safeParseDate(minValue);
  const parsedMax = safeParseDate(maxValue);

  return (
    <AriaDatePicker
      ref={ref}
      isDisabled={disabled}
      isRequired={required}
      isInvalid={Boolean(error)}
      {...(parsedValue !== undefined ? { value: parsedValue } : {})}
      {...(parsedDefault !== undefined && parsedDefault !== null
        ? { defaultValue: parsedDefault }
        : {})}
      {...(parsedMin !== null ? { minValue: parsedMin } : {})}
      {...(parsedMax !== null ? { maxValue: parsedMax } : {})}
      {...(onChange !== undefined
        ? { onChange: (date) => onChange(date ? date.toString() : null) }
        : {})}
      {...(!label ? { 'aria-label': t('date.pickDate') } : {})}
      className={cx('sl-field', className)}
    >
      {label !== undefined && (
        <AriaLabel className="sl-field__label-row">
          <span>{label}</span>
          {required && (
            <span className="sl-field__required" aria-hidden="true">
              *
            </span>
          )}
        </AriaLabel>
      )}
      <AriaGroup
        className={cx(
          'sl-control',
          Boolean(error) && 'sl-control--invalid',
          disabled && 'sl-control--disabled',
        )}
      >
        <AriaDateInput className="sl-date-input">
          {(segment) => <AriaDateSegment segment={segment} className="sl-date-segment" />}
        </AriaDateInput>
        <AriaButton aria-label={t('date.pickDate')} className="sl-control__action">
          <Icon icon={CalendarIcon} size="sm" />
        </AriaButton>
      </AriaGroup>
      {hint && !error && <p className="sl-field__hint">{hint}</p>}
      {error && (
        <p role="alert" className="sl-field__error">
          <Icon icon={AlertCircle} size="xs" />
          <span>{error}</span>
        </p>
      )}
      <TopLayerPopover placement="bottom start" offset={6} className="sl-popover">
        <AriaDialog className="sl-dialog">
          <Suspense fallback={<div className="sl-calendar sl-calendar--loading" />}>
            <LazySingleCalendar />
          </Suspense>
        </AriaDialog>
      </TopLayerPopover>
    </AriaDatePicker>
  );
});

DatePicker.displayName = 'DatePicker';

export interface DateRangeValue {
  readonly start: string;
  readonly end: string;
}

export interface DateRangePickerProps {
  readonly label?: ReactNode;
  readonly hint?: ReactNode;
  readonly error?: ReactNode;
  readonly value?: DateRangeValue | null;
  readonly defaultValue?: DateRangeValue;
  readonly onChange?: (range: DateRangeValue | null) => void;
  readonly minValue?: string;
  readonly maxValue?: string;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly className?: string;
}

function parseRange(
  range?: DateRangeValue | null,
): { start: CalendarDate; end: CalendarDate } | null {
  if (!range) return null;
  const start = safeParseDate(range.start);
  const end = safeParseDate(range.end);
  if (!start || !end) return null;
  return { start, end };
}

export const DateRangePicker = forwardRef<HTMLDivElement, DateRangePickerProps>(
  function DateRangePicker(
    {
      label,
      hint,
      error,
      value,
      defaultValue,
      onChange,
      minValue,
      maxValue,
      required = false,
      disabled = false,
      className,
    },
    ref,
  ) {
    const { t } = useMessages();
    const parsedValue = value !== undefined ? parseRange(value) : undefined;
    const parsedDefault = defaultValue !== undefined ? parseRange(defaultValue) : undefined;
    const parsedMin = safeParseDate(minValue);
    const parsedMax = safeParseDate(maxValue);

    return (
      <AriaDateRangePicker
        ref={ref}
        isDisabled={disabled}
        isRequired={required}
        isInvalid={Boolean(error)}
        {...(parsedValue !== undefined ? { value: parsedValue } : {})}
        {...(parsedDefault !== undefined && parsedDefault !== null
          ? { defaultValue: parsedDefault }
          : {})}
        {...(parsedMin !== null ? { minValue: parsedMin } : {})}
        {...(parsedMax !== null ? { maxValue: parsedMax } : {})}
        {...(onChange !== undefined
          ? {
              onChange: (range) =>
                onChange(
                  range ? { start: range.start.toString(), end: range.end.toString() } : null,
                ),
            }
          : {})}
        {...(!label ? { 'aria-label': t('date.pickDate') } : {})}
        className={cx('sl-field', className)}
      >
        {label !== undefined && (
          <AriaLabel className="sl-field__label-row">
            <span>{label}</span>
            {required && (
              <span className="sl-field__required" aria-hidden="true">
                *
              </span>
            )}
          </AriaLabel>
        )}
        <AriaGroup
          className={cx(
            'sl-control',
            Boolean(error) && 'sl-control--invalid',
            disabled && 'sl-control--disabled',
          )}
        >
          <div className="sl-date-input">
            <AriaDateInput slot="start" className="sl-inline">
              {(segment) => <AriaDateSegment segment={segment} className="sl-date-segment" />}
            </AriaDateInput>
            <span aria-hidden="true" className="sl-text sl-text--muted">
              –
            </span>
            <AriaDateInput slot="end" className="sl-inline">
              {(segment) => <AriaDateSegment segment={segment} className="sl-date-segment" />}
            </AriaDateInput>
          </div>
          <AriaButton aria-label={t('date.pickDate')} className="sl-control__action">
            <Icon icon={CalendarIcon} size="sm" />
          </AriaButton>
        </AriaGroup>
        {hint && !error && <p className="sl-field__hint">{hint}</p>}
        {error && (
          <p role="alert" className="sl-field__error">
            <Icon icon={AlertCircle} size="xs" />
            <span>{error}</span>
          </p>
        )}
        <TopLayerPopover placement="bottom start" offset={6} className="sl-popover">
          <AriaDialog className="sl-dialog">
            <Suspense fallback={<div className="sl-calendar sl-calendar--loading" />}>
              <LazyRangeCalendar />
            </Suspense>
          </AriaDialog>
        </TopLayerPopover>
      </AriaDateRangePicker>
    );
  },
);

DateRangePicker.displayName = 'DateRangePicker';
