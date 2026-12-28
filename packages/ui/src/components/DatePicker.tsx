import { forwardRef, type ReactNode } from 'react';
import type { CalendarDate } from '@internationalized/date';
import { AlertCircle, Calendar as CalendarIcon } from 'lucide-react';
import {
  Button as AriaButton,
  Calendar as AriaCalendar,
  DateInput as AriaDateInput,
  DatePicker as AriaDatePicker,
  DateRangePicker as AriaDateRangePicker,
  DateSegment as AriaDateSegment,
  Dialog as AriaDialog,
  Group as AriaGroup,
  Label as AriaLabel,
  RangeCalendar as AriaRangeCalendar,
  Text as AriaText,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { TopLayerPopover } from '../lib/TopLayerPopover.js';
import { CalendarBody, safeParseDate, type DateRangeValue } from './Calendar.js';

export interface DatePickerProps {
  /** Visible label above the field. Without one, the field is named by the "Choose date" message. */
  readonly label?: ReactNode;
  /** Help text under the field. Hidden while `error` is shown. */
  readonly hint?: ReactNode;
  /** Error message under the field. Marks the field invalid and is announced. */
  readonly error?: ReactNode;
  /** ISO date string 'YYYY-MM-DD'. */
  readonly value?: string | null;
  /** Date shown at first, as `YYYY-MM-DD` (uncontrolled). */
  readonly defaultValue?: string;
  /** Called with the date as `YYYY-MM-DD`, or `null` when it is cleared. */
  readonly onChange?: (isoDate: string | null) => void;
  /** Earliest date that can be picked, as `YYYY-MM-DD`. */
  readonly minValue?: string;
  /** Latest date that can be picked, as `YYYY-MM-DD`. */
  readonly maxValue?: string;
  /** Marks the field as required and shows an asterisk after the label. */
  readonly required?: boolean;
  /** Stops typing and opening the calendar. */
  readonly disabled?: boolean;
  /** Extra class for the field wrapper. */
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
      {hint && !error && (
        <AriaText slot="description" elementType="p" className="sl-field__hint">
          {hint}
        </AriaText>
      )}
      {error && (
        <AriaText slot="errorMessage" elementType="p" role="alert" className="sl-field__error">
          <Icon icon={AlertCircle} size="xs" />
          <span>{error}</span>
        </AriaText>
      )}
      <TopLayerPopover placement="bottom start" offset={6} className="sl-popover">
        <AriaDialog className="sl-dialog">
          <AriaCalendar className="sl-calendar">
            <CalendarBody />
          </AriaCalendar>
        </AriaDialog>
      </TopLayerPopover>
    </AriaDatePicker>
  );
});

DatePicker.displayName = 'DatePicker';

export type { DateRangeValue };

export interface DateRangePickerProps {
  /** Visible label above the field. Without one, the field is named by the "Choose date" message. */
  readonly label?: ReactNode;
  /** Help text under the field. Hidden while `error` is shown. */
  readonly hint?: ReactNode;
  /** Error message under the field. Marks the field invalid and is announced. */
  readonly error?: ReactNode;
  /** Picked range as `YYYY-MM-DD` strings (controlled), or `null` for none. */
  readonly value?: DateRangeValue | null;
  /** Range shown at first (uncontrolled). */
  readonly defaultValue?: DateRangeValue;
  /** Called with the range, or `null` when it is cleared. */
  readonly onChange?: (range: DateRangeValue | null) => void;
  /** Earliest date that can be picked, as `YYYY-MM-DD`. */
  readonly minValue?: string;
  /** Latest date that can be picked, as `YYYY-MM-DD`. */
  readonly maxValue?: string;
  /** Marks the field as required and shows an asterisk after the label. */
  readonly required?: boolean;
  /** Stops typing and opening the calendar. */
  readonly disabled?: boolean;
  /** Extra class for the field wrapper. */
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
        {hint && !error && (
          <AriaText slot="description" elementType="p" className="sl-field__hint">
            {hint}
          </AriaText>
        )}
        {error && (
          <AriaText slot="errorMessage" elementType="p" role="alert" className="sl-field__error">
            <Icon icon={AlertCircle} size="xs" />
            <span>{error}</span>
          </AriaText>
        )}
        <TopLayerPopover placement="bottom start" offset={6} className="sl-popover">
          <AriaDialog className="sl-dialog">
            <AriaRangeCalendar className="sl-calendar sl-calendar--range">
              <CalendarBody />
            </AriaRangeCalendar>
          </AriaDialog>
        </TopLayerPopover>
      </AriaDateRangePicker>
    );
  },
);

DateRangePicker.displayName = 'DateRangePicker';
