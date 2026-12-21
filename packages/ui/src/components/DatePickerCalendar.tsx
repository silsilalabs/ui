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
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { useTheme } from '../foundations/ThemeProvider.js';

/**
 * Calendar grids for DatePicker and DateRangePicker. Kept in its own module so it loads
 * only when a picker's popover first opens. They read value, range and limits from the
 * surrounding React Aria picker.
 */
function useNavIcons() {
  const { t } = useMessages();
  const { direction } = useTheme();
  const PrevIcon = direction === 'rtl' ? ChevronRight : ChevronLeft;
  const NextIcon = direction === 'rtl' ? ChevronLeft : ChevronRight;
  return { t, PrevIcon, NextIcon };
}

export function DatePickerSingleCalendar() {
  const { t, PrevIcon, NextIcon } = useNavIcons();
  return (
    <AriaCalendar className="sl-calendar">
      <header className="sl-calendar__header">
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
      </header>
      <AriaCalendarGrid className="sl-calendar__grid">
        <AriaCalendarGridHeader>
          {(day) => <AriaCalendarHeaderCell>{day}</AriaCalendarHeaderCell>}
        </AriaCalendarGridHeader>
        <AriaCalendarGridBody>
          {(date) => <AriaCalendarCell date={date} className="sl-calendar__cell" />}
        </AriaCalendarGridBody>
      </AriaCalendarGrid>
    </AriaCalendar>
  );
}

export function DatePickerRangeCalendar() {
  const { t, PrevIcon, NextIcon } = useNavIcons();
  return (
    <AriaRangeCalendar className="sl-calendar">
      <header className="sl-calendar__header">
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
      </header>
      <AriaCalendarGrid className="sl-calendar__grid">
        <AriaCalendarGridHeader>
          {(day) => <AriaCalendarHeaderCell>{day}</AriaCalendarHeaderCell>}
        </AriaCalendarGridHeader>
        <AriaCalendarGridBody>
          {(date) => <AriaCalendarCell date={date} className="sl-calendar__cell" />}
        </AriaCalendarGridBody>
      </AriaCalendarGrid>
    </AriaRangeCalendar>
  );
}
