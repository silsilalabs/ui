import { forwardRef, type ReactNode } from 'react';
import { parseDateTime, type CalendarDateTime, type DateValue } from '@internationalized/date';
import { AlertCircle, Calendar as CalendarIcon } from 'lucide-react';
import {
  Button as AriaButton,
  Calendar as AriaCalendar,
  DateInput as AriaDateInput,
  DatePicker as AriaDatePicker,
  DateSegment as AriaDateSegment,
  Dialog as AriaDialog,
  Group as AriaGroup,
  Label as AriaLabel,
  Text as AriaText,
  type DatePickerProps as AriaDatePickerProps,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { VisuallyHidden } from '../foundations/VisuallyHidden.js';
import { TopLayerPopover } from '../lib/TopLayerPopover.js';
import type { DataAttributes } from '../lib/props.js';
import { cx } from '../lib/variants.js';
import { CalendarBody } from './Calendar.js';

function safeParseDateTime(value?: string | null): CalendarDateTime | null {
  if (!value) return null;
  try {
    return parseDateTime(value);
  } catch {
    return null;
  }
}

/** `YYYY-MM-DDTHH:mm` (or with `:ss`) from a react-aria date value. */
const toDateTimeString = (date: DateValue, withSeconds: boolean): string => {
  const text = date.toString();
  const [day, time = '00:00:00'] = text.split('T');
  return `${day}T${withSeconds ? time.slice(0, 8) : time.slice(0, 5)}`;
};

/** Native and react-aria props passed to the field element, such as `data-*` and events. */
type PassThrough = Omit<
  AriaDatePickerProps<DateValue>,
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'minValue'
  | 'maxValue'
  | 'granularity'
  | 'hourCycle'
  | 'isRequired'
  | 'isDisabled'
  | 'isReadOnly'
  | 'isInvalid'
  | 'name'
  | 'id'
  | 'aria-label'
  | 'children'
  | 'className'
  | 'style'
  | 'render'
> &
  DataAttributes;

export interface DateTimeFieldProps extends PassThrough {
  /** Visible label above the field. */
  readonly label?: ReactNode;
  /** Accessible name when there is no visible label. Defaults to the "Date and time" message. */
  readonly 'aria-label'?: string;
  /** Help text under the field. Hidden while `error` is shown. */
  readonly hint?: ReactNode;
  /** Error message under the field. Marks the field invalid. */
  readonly error?: ReactNode;
  /** Local date and time as `YYYY-MM-DDTHH:mm`, or `null` for none. No time zone. */
  readonly value?: string | null;
  /** Date and time shown at first, as `YYYY-MM-DDTHH:mm` (uncontrolled). */
  readonly defaultValue?: string;
  /** Called with `YYYY-MM-DDTHH:mm` (with `:ss` when `granularity` is `second`), or `null` when cleared. */
  readonly onChange?: (dateTime: string | null) => void;
  /** Earliest date and time allowed, as `YYYY-MM-DDTHH:mm`. */
  readonly minValue?: string;
  /** Latest date and time allowed, as `YYYY-MM-DDTHH:mm`. */
  readonly maxValue?: string;
  /** Smallest time unit shown. Defaults to `minute`. */
  readonly granularity?: 'hour' | 'minute' | 'second';
  /** Force a 12 or 24-hour clock. Defaults to the locale's. */
  readonly hourCycle?: 12 | 24;
  /** Marks the field as required and shows an asterisk after the label. */
  readonly required?: boolean;
  /** Stops typing and opening the calendar. */
  readonly disabled?: boolean;
  /** Shows the value but does not let it change. */
  readonly readOnly?: boolean;
  /** Form field name, so the value is sent with a native form. */
  readonly name?: string;
  /** Id of the field element. */
  readonly id?: string;
  /** Extra class for the field wrapper. */
  readonly className?: string;
}

/**
 * A date and a time of day in one field, typed by parts or with the date picked from
 * a calendar. Values are local wall-clock times (`YYYY-MM-DDTHH:mm`); store a time
 * zone beside them if the moment matters across places.
 */
export const DateTimeField = forwardRef<HTMLDivElement, DateTimeFieldProps>(function DateTimeField(
  {
    label,
    'aria-label': ariaLabel,
    hint,
    error,
    value,
    defaultValue,
    onChange,
    minValue,
    maxValue,
    granularity = 'minute',
    hourCycle,
    required = false,
    disabled = false,
    readOnly,
    name,
    id,
    className,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const parsedValue = value !== undefined ? safeParseDateTime(value) : undefined;
  const parsedDefault = safeParseDateTime(defaultValue);
  const parsedMin = safeParseDateTime(minValue);
  const parsedMax = safeParseDateTime(maxValue);
  return (
    <AriaDatePicker
      {...rest}
      ref={ref}
      granularity={granularity}
      isDisabled={disabled}
      isRequired={required}
      isInvalid={Boolean(error)}
      className={cx('sl-field', 'sl-date-time-field', className)}
      {...(parsedValue !== undefined ? { value: parsedValue } : {})}
      {...(parsedDefault !== null ? { defaultValue: parsedDefault } : {})}
      {...(parsedMin !== null ? { minValue: parsedMin } : {})}
      {...(parsedMax !== null ? { maxValue: parsedMax } : {})}
      {...(hourCycle !== undefined ? { hourCycle } : {})}
      {...(readOnly !== undefined ? { isReadOnly: readOnly } : {})}
      {...(name !== undefined ? { name } : {})}
      {...(id !== undefined ? { id } : {})}
      {...(label === undefined ? { 'aria-label': ariaLabel ?? t('date.dateTime') } : {})}
      {...(onChange !== undefined
        ? {
            onChange: (date: DateValue | null) =>
              onChange(date ? toDateTimeString(date, granularity === 'second') : null),
          }
        : {})}
    >
      {label !== undefined && (
        <AriaLabel className="sl-field__label-row">
          <span>{label}</span>
          {required && (
            <>
              <span className="sl-field__required" aria-hidden="true">
                *
              </span>
              <VisuallyHidden>{t('a11y.required')}</VisuallyHidden>
            </>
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
      {error ? (
        <AriaText slot="errorMessage" className="sl-field__error">
          <Icon icon={AlertCircle} size="xs" />
          <span>{error}</span>
        </AriaText>
      ) : (
        hint && (
          <AriaText slot="description" className="sl-field__hint">
            {hint}
          </AriaText>
        )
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

DateTimeField.displayName = 'DateTimeField';
