import { forwardRef, type ReactNode } from 'react';
import { parseTime, type Time } from '@internationalized/date';
import { AlertCircle, Clock } from 'lucide-react';
import {
  DateInput as AriaDateInput,
  DateSegment as AriaDateSegment,
  Label as AriaLabel,
  Text as AriaText,
  TimeField as AriaTimeField,
  type TimeValue,
  type TimeFieldProps as AriaTimeFieldProps,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { VisuallyHidden } from '../foundations/VisuallyHidden.js';
import type { DataAttributes } from '../lib/props.js';
import { cx } from '../lib/variants.js';

function safeParseTime(value?: string | null): Time | null {
  if (!value) return null;
  try {
    return parseTime(value);
  } catch {
    return null;
  }
}

/** `HH:mm` (or `HH:mm:ss` with seconds) from a react-aria time value. */
const toTimeString = (time: TimeValue, withSeconds: boolean): string => {
  const pad = (part: number) => String(part).padStart(2, '0');
  const base = `${pad(time.hour)}:${pad(time.minute)}`;
  return withSeconds ? `${base}:${pad(time.second)}` : base;
};

/** Native and react-aria props passed to the field element, such as `data-*` and events. */
type PassThrough = Omit<
  AriaTimeFieldProps<TimeValue>,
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

export interface TimePickerProps extends PassThrough {
  /** Visible label above the field. */
  readonly label?: ReactNode;
  /** Accessible name when there is no visible label. Defaults to the "Time" message. */
  readonly 'aria-label'?: string;
  /** Help text under the field. Hidden while `error` is shown. */
  readonly hint?: ReactNode;
  /** Error message under the field. Marks the field invalid. */
  readonly error?: ReactNode;
  /** 24-hour time as `HH:mm` (or `HH:mm:ss`), or `null` for none. */
  readonly value?: string | null;
  /** Time shown at first, as `HH:mm` (uncontrolled). */
  readonly defaultValue?: string;
  /** Called with `HH:mm` (or `HH:mm:ss` when `granularity` is `second`), or `null` when cleared. */
  readonly onChange?: (time: string | null) => void;
  /** Earliest time allowed, as `HH:mm`. */
  readonly minValue?: string;
  /** Latest time allowed, as `HH:mm`. */
  readonly maxValue?: string;
  /** Smallest unit shown. Defaults to `minute`. */
  readonly granularity?: 'hour' | 'minute' | 'second';
  /** Force a 12 or 24-hour clock. Defaults to the locale's. */
  readonly hourCycle?: 12 | 24;
  /** Marks the field as required and shows an asterisk after the label. */
  readonly required?: boolean;
  /** Stops typing and stepping. */
  readonly disabled?: boolean;
  /** Shows the time but does not let it change. */
  readonly readOnly?: boolean;
  /** Form field name, so the time is sent with a native form. */
  readonly name?: string;
  /** Id of the field element. */
  readonly id?: string;
  /** Extra class for the field wrapper. */
  readonly className?: string;
}

/**
 * Time of day typed into hour and minute parts, each of which also steps with the
 * arrow keys. Values go in and out as 24-hour `HH:mm` whatever clock the locale shows.
 */
export const TimePicker = forwardRef<HTMLDivElement, TimePickerProps>(function TimePicker(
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
  const parsedValue = value !== undefined ? safeParseTime(value) : undefined;
  const parsedDefault = safeParseTime(defaultValue);
  const parsedMin = safeParseTime(minValue);
  const parsedMax = safeParseTime(maxValue);
  return (
    <AriaTimeField
      {...rest}
      ref={ref}
      granularity={granularity}
      isDisabled={disabled}
      isRequired={required}
      isInvalid={Boolean(error)}
      className={cx('sl-field', 'sl-time-picker', className)}
      {...(parsedValue !== undefined ? { value: parsedValue } : {})}
      {...(parsedDefault !== null ? { defaultValue: parsedDefault } : {})}
      {...(parsedMin !== null ? { minValue: parsedMin } : {})}
      {...(parsedMax !== null ? { maxValue: parsedMax } : {})}
      {...(hourCycle !== undefined ? { hourCycle } : {})}
      {...(readOnly !== undefined ? { isReadOnly: readOnly } : {})}
      {...(name !== undefined ? { name } : {})}
      {...(id !== undefined ? { id } : {})}
      {...(label === undefined ? { 'aria-label': ariaLabel ?? t('date.time') } : {})}
      {...(onChange !== undefined
        ? {
            onChange: (time: TimeValue | null) =>
              onChange(time ? toTimeString(time, granularity === 'second') : null),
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
      <div
        className={cx(
          'sl-control',
          Boolean(error) && 'sl-control--invalid',
          disabled && 'sl-control--disabled',
        )}
      >
        <span className="sl-control__affix" aria-hidden="true">
          <Icon icon={Clock} size="sm" />
        </span>
        <AriaDateInput className="sl-date-input">
          {(segment) => <AriaDateSegment segment={segment} className="sl-date-segment" />}
        </AriaDateInput>
      </div>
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
    </AriaTimeField>
  );
});

TimePicker.displayName = 'TimePicker';
