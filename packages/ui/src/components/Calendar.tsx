import { forwardRef } from 'react';
import { parseDate, type CalendarDate, type DateValue } from '@internationalized/date';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Button as AriaButton,
  Calendar as AriaCalendar,
  CalendarCell as AriaCalendarCell,
  CalendarGrid as AriaCalendarGrid,
  CalendarGridBody as AriaCalendarGridBody,
  CalendarGridHeader as AriaCalendarGridHeader,
  CalendarHeaderCell as AriaCalendarHeaderCell,
  Heading as AriaHeading,
  RangeCalendar as AriaRangeCalendar,
  Text as AriaText,
  type CalendarProps as AriaCalendarProps,
  type RangeCalendarProps as AriaRangeCalendarProps,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { useTheme } from '../foundations/ThemeProvider.js';
import type { DataAttributes } from '../lib/props.js';
import { cx } from '../lib/variants.js';

/** Parses `YYYY-MM-DD`, or returns `null` for empty or invalid input. */
export function safeParseDate(iso?: string | null): CalendarDate | null {
  if (!iso) return null;
  try {
    return parseDate(iso);
  } catch {
    return null;
  }
}

/** ISO date (`YYYY-MM-DD`) of any react-aria date value, dropping a time part. */
export const toIsoDate = (date: DateValue): string => date.toString().slice(0, 10);

/**
 * Header with previous and next buttons, the month title and the day grid. Shared by
 * `Calendar`, `RangeCalendar` and the pickers' popovers. Internal.
 */
export function CalendarBody({ visibleMonths = 1 }: { readonly visibleMonths?: 1 | 2 }) {
  const { t } = useMessages();
  const { direction } = useTheme();
  const PrevIcon = direction === 'rtl' ? ChevronRight : ChevronLeft;
  const NextIcon = direction === 'rtl' ? ChevronLeft : ChevronRight;
  return (
    <>
      <div className="sl-calendar__header">
        <AriaButton
          slot="previous"
          aria-label={t('date.previousPeriod')}
          className="sl-button sl-button--ghost sl-button--icon-only sl-button--sm"
        >
          <Icon icon={PrevIcon} size="sm" />
        </AriaButton>
        <AriaHeading className="sl-calendar__title" />
        <AriaButton
          slot="next"
          aria-label={t('date.nextPeriod')}
          className="sl-button sl-button--ghost sl-button--icon-only sl-button--sm"
        >
          <Icon icon={NextIcon} size="sm" />
        </AriaButton>
      </div>
      <div className="sl-calendar__months">
        {Array.from({ length: visibleMonths }, (_, offset) => (
          <AriaCalendarGrid
            key={offset}
            className="sl-calendar__grid"
            {...(offset > 0 ? { offset: { months: offset } } : {})}
          >
            <AriaCalendarGridHeader>
              {(day) => <AriaCalendarHeaderCell>{day}</AriaCalendarHeaderCell>}
            </AriaCalendarGridHeader>
            <AriaCalendarGridBody>
              {(date) => <AriaCalendarCell date={date} className="sl-calendar__cell" />}
            </AriaCalendarGridBody>
          </AriaCalendarGrid>
        ))}
      </div>
    </>
  );
}

type SharedAriaKeys = Extract<
  keyof AriaCalendarProps<DateValue>,
  keyof AriaRangeCalendarProps<DateValue>
>;

/** Native and react-aria props passed to the calendar element, such as `data-*` and events. */
type CalendarPassThrough = Omit<
  Pick<AriaCalendarProps<DateValue>, SharedAriaKeys>,
  | keyof CalendarOwnProps
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'isDisabled'
  | 'isReadOnly'
  | 'isInvalid'
  | 'isDateUnavailable'
  | 'defaultFocusedValue'
  | 'visibleDuration'
  | 'children'
  | 'style'
  | 'render'
> &
  DataAttributes;

interface CalendarCommonProps extends CalendarOwnProps, CalendarPassThrough {}

interface CalendarOwnProps {
  /** Accessible name. Defaults to the "Calendar" message. */
  readonly 'aria-label'?: string;
  /** Earliest date that can be picked, as `YYYY-MM-DD`. */
  readonly minValue?: string;
  /** Latest date that can be picked, as `YYYY-MM-DD`. */
  readonly maxValue?: string;
  /** Return `true` for dates that cannot be picked, such as holidays or full days. */
  readonly isDateUnavailable?: (isoDate: string) => boolean;
  /** Month shown first when there is no value, as `YYYY-MM-DD`. */
  readonly defaultFocusedValue?: string;
  /** Show two months side by side (on wide screens). */
  readonly visibleMonths?: 1 | 2;
  /** Show a message under the grid, such as why a date cannot be picked. */
  readonly errorMessage?: string;
  /** Stops all interaction with the calendar. */
  readonly disabled?: boolean;
  /** Shows the value but does not let it change. */
  readonly readOnly?: boolean;
  /** Moves focus into the calendar when it first renders. */
  readonly autoFocus?: boolean;
  /** Id of the calendar element. */
  readonly id?: string;
  /** Extra class for the calendar element. */
  readonly className?: string;
}

/** Splits the shared own props into react-aria props, and returns the rest to pass on. */
function splitCommon<P extends CalendarCommonProps>(props: P) {
  const {
    'aria-label': _ariaLabel,
    minValue,
    maxValue,
    isDateUnavailable: unavailable,
    defaultFocusedValue,
    visibleMonths,
    errorMessage,
    disabled,
    readOnly,
    autoFocus,
    id,
    className: _className,
    ...rest
  } = props;
  const min = safeParseDate(minValue);
  const max = safeParseDate(maxValue);
  const focused = safeParseDate(defaultFocusedValue);
  const aria = {
    ...(min !== null ? { minValue: min } : {}),
    ...(max !== null ? { maxValue: max } : {}),
    ...(focused !== null ? { defaultFocusedValue: focused } : {}),
    ...(unavailable !== undefined
      ? { isDateUnavailable: (date: DateValue) => unavailable(toIsoDate(date)) }
      : {}),
    ...(visibleMonths === 2 ? { visibleDuration: { months: 2 } } : {}),
    ...(disabled !== undefined ? { isDisabled: disabled } : {}),
    ...(readOnly !== undefined ? { isReadOnly: readOnly } : {}),
    ...(autoFocus !== undefined ? { autoFocus } : {}),
    ...(errorMessage !== undefined ? { isInvalid: true } : {}),
    ...(id !== undefined ? { id } : {}),
  };
  return { aria, rest };
}

export interface CalendarProps extends CalendarCommonProps {
  /** Picked date as `YYYY-MM-DD`, or `null` for none. */
  readonly value?: string | null;
  /** Date picked at first, as `YYYY-MM-DD` (uncontrolled). */
  readonly defaultValue?: string;
  /** Called with the picked date as `YYYY-MM-DD`. */
  readonly onChange?: (isoDate: string) => void;
}

/**
 * A month grid shown inline, without a field, for booking pages and schedules.
 * Arrow keys move by day, Page Up and Down by month. Use `DatePicker` for a field
 * that opens a calendar.
 */
export const Calendar = forwardRef<HTMLDivElement, CalendarProps>(function Calendar(props, ref) {
  const { t } = useMessages();
  const { aria, rest } = splitCommon(props);
  const { value, defaultValue, onChange, ...passThrough } = rest;
  const { visibleMonths = 1, errorMessage, className } = props;
  const parsedValue = value !== undefined ? safeParseDate(value) : undefined;
  const parsedDefault = safeParseDate(defaultValue);
  return (
    <AriaCalendar
      ref={ref}
      aria-label={props['aria-label'] ?? t('date.calendar')}
      className={cx(
        'sl-calendar',
        'sl-calendar--standalone',
        visibleMonths === 2 && 'sl-calendar--two-months',
        className,
      )}
      {...passThrough}
      {...aria}
      {...(parsedValue !== undefined ? { value: parsedValue } : {})}
      {...(parsedDefault !== null ? { defaultValue: parsedDefault } : {})}
      {...(onChange !== undefined ? { onChange: (date) => onChange(toIsoDate(date)) } : {})}
    >
      <CalendarBody visibleMonths={visibleMonths} />
      {errorMessage !== undefined && (
        <AriaText slot="errorMessage" className="sl-field__error">
          {errorMessage}
        </AriaText>
      )}
    </AriaCalendar>
  );
});

Calendar.displayName = 'Calendar';

export interface DateRangeValue {
  readonly start: string;
  readonly end: string;
}

export interface RangeCalendarProps extends CalendarCommonProps {
  /** Picked range as `YYYY-MM-DD` strings, or `null` for none. */
  readonly value?: DateRangeValue | null;
  /** Range picked at first (uncontrolled). */
  readonly defaultValue?: DateRangeValue;
  /** Called with the range once both ends are picked. */
  readonly onChange?: (range: DateRangeValue) => void;
  /** Let a range run across unavailable dates. Off by default. */
  readonly allowsNonContiguousRanges?: boolean;
}

function parseRange(range?: DateRangeValue | null) {
  if (!range) return null;
  const start = safeParseDate(range.start);
  const end = safeParseDate(range.end);
  return start && end ? { start, end } : null;
}

/** An inline month grid for picking a start and end date, such as a stay or a report period. */
export const RangeCalendar = forwardRef<HTMLDivElement, RangeCalendarProps>(
  function RangeCalendar(props, ref) {
    const { t } = useMessages();
    const { aria, rest } = splitCommon(props);
    const { value, defaultValue, onChange, allowsNonContiguousRanges, ...passThrough } = rest;
    const { visibleMonths = 1, errorMessage, className } = props;
    const parsedValue = value !== undefined ? parseRange(value) : undefined;
    const parsedDefault = parseRange(defaultValue);
    return (
      <AriaRangeCalendar
        ref={ref}
        aria-label={props['aria-label'] ?? t('date.calendar')}
        className={cx(
          'sl-calendar',
          'sl-calendar--standalone',
          'sl-calendar--range',
          visibleMonths === 2 && 'sl-calendar--two-months',
          className,
        )}
        {...passThrough}
        {...aria}
        {...(parsedValue !== undefined ? { value: parsedValue } : {})}
        {...(parsedDefault !== null ? { defaultValue: parsedDefault } : {})}
        {...(allowsNonContiguousRanges !== undefined ? { allowsNonContiguousRanges } : {})}
        {...(onChange !== undefined
          ? {
              onChange: (range) =>
                onChange({ start: toIsoDate(range.start), end: toIsoDate(range.end) }),
            }
          : {})}
      >
        <CalendarBody visibleMonths={visibleMonths} />
        {errorMessage !== undefined && (
          <AriaText slot="errorMessage" className="sl-field__error">
            {errorMessage}
          </AriaText>
        )}
      </AriaRangeCalendar>
    );
  },
);

RangeCalendar.displayName = 'RangeCalendar';
